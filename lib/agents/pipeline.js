import { inngest } from "@/lib/inngest"
import { createServiceClient } from "@/lib/supabase"
import { validateEmail } from "./email-validator"
import { researchCompany } from "./company-researcher"
import { scoreBehavior } from "./behavior-scorer"
import { computeConsensus } from "./consensus-engine"
import { generatePitch } from "./pitch-generator"
import { sendLeadNotification } from "@/lib/email"

export const leadPipeline = inngest.createFunction(
  { id: "lead-pipeline", retries: 3, triggers: [{ event: "lead/created" }] },
  async ({ event, step }) => {
    const { leadId, orgId } = event.data
    const supabase = createServiceClient()

    const { data: lead } = await step.run("fetch-lead", async () => {
      const { data, error } = await supabase
        .from("leads")
        .select("*, visitors(*)")
        .eq("id", leadId)
        .single()
      if (error) throw error
      return data
    })

    const [emailResult, companyResult, behaviorResult] = await Promise.all([
      step.run("email-validator", () => validateEmail(lead.email)),
      step.run("company-researcher", () => researchCompany(lead.email, lead.form_data)),
      step.run("behavior-scorer", () => scoreBehavior(lead.visitor_id)),
    ])

    const consensus = await step.run("consensus-engine", () =>
      computeConsensus(emailResult, companyResult, behaviorResult)
    )

    let pitch = null
    if (consensus.final_score >= 40 && !consensus.disqualified) {
      pitch = await step.run("pitch-generator", () =>
        generatePitch(lead, companyResult, behaviorResult)
      )
    }

    await step.run("update-lead", async () => {
      const { error } = await supabase
        .from("leads")
        .update({
          email_valid: emailResult.valid,
          is_personal_email: emailResult.is_personal,
          is_disposable_email: emailResult.disposable,
          company_name: companyResult?.company_name || null,
          company_domain: companyResult?.domain || null,
          company_size: companyResult?.size || null,
          company_industry: companyResult?.industry || null,
          company_summary: companyResult?.summary || null,
          behavior_score: consensus.behavior_score,
          firmographic_score: consensus.firmographic_score,
          email_quality_score: consensus.email_quality_score,
          final_score: consensus.final_score,
          intent_tier: consensus.intent_tier,
          ai_pitch: pitch,
          status: consensus.disqualified ? "disqualified" : "new",
        })
        .eq("id", leadId)

      if (error) throw error
    })

    await step.run("send-notification", async () => {
      const { data: org } = await supabase
        .from("organizations")
        .select("*")
        .eq("id", orgId)
        .single()

      if (
        !org.notifications_paused &&
        org.notification_email &&
        consensus.final_score >= (org.min_score_threshold || 40) &&
        !consensus.disqualified
      ) {
        await sendLeadNotification({
          to: org.notification_email,
          lead: { ...lead, ...consensus, ai_pitch: pitch },
          company: companyResult,
          behavior: behaviorResult,
          appUrl: process.env.NEXT_PUBLIC_APP_URL,
        })

        await supabase
          .from("leads")
          .update({ notified_at: new Date().toISOString() })
          .eq("id", leadId)
      }
    })

    return { leadId, score: consensus.final_score, tier: consensus.intent_tier }
  }
)
