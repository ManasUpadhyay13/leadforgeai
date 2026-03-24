import { Resend } from "resend"
import { LeadNotificationEmail } from "@/components/emails/lead-notification"

const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendLeadNotification({ to, lead, company, behavior, appUrl }) {
  const subject = company?.company_name
    ? `New Lead: ${lead.name || lead.email} from ${company.company_name} — Score: ${lead.final_score}/100`
    : `New Lead: ${lead.name || lead.email} — Score: ${lead.final_score}/100`

  await resend.emails.send({
    from: "LeadForge AI <notifications@leadforgeai.com>",
    to,
    subject,
    react: LeadNotificationEmail({ lead, company, behavior, appUrl }),
  })
}
