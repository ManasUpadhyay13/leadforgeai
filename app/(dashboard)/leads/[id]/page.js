import { getAuthOrg } from "@/lib/auth"
import { getLeadDetail } from "@/lib/dashboard"
import { redirect, notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { IntentBadge } from "@/components/dashboard/intent-badge"
import { ScoreBadge } from "@/components/dashboard/score-badge"
import { StatusActions } from "@/components/dashboard/status-actions"
import { BehaviorTimeline } from "@/components/dashboard/behavior-timeline"
import { ScoreBreakdown } from "@/components/dashboard/score-breakdown"
import { PitchCard } from "@/components/dashboard/pitch-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default async function LeadDetailPage({ params }) {
  const org = await getAuthOrg()
  if (!org) redirect("/sign-in")

  const { id } = await params
  const lead = await getLeadDetail(org.id, id)
  if (!lead) notFound()

  return (
    <div>
      {/* Back link */}
      <Link href="/leads" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4">
        <ArrowLeft className="h-4 w-4" />
        Back to Leads
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-xl font-semibold">{lead.name || "Unknown"}</h1>
            {lead.intent_tier && <IntentBadge tier={lead.intent_tier} />}
            <ScoreBadge score={lead.final_score ?? 0} />
          </div>
          <p className="text-sm text-muted-foreground">{lead.email}</p>
        </div>
        <StatusActions leadId={lead.id} currentStatus={lead.status} />
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-5 gap-6">
        {/* Left column - 60% */}
        <div className="col-span-3 space-y-6">
          {/* Company Research */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Company Research</CardTitle>
            </CardHeader>
            <CardContent>
              {lead.company_name ? (
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Company:</span> {lead.company_name}</p>
                  {lead.company_industry && <p><span className="font-medium">Industry:</span> {lead.company_industry}</p>}
                  {lead.company_size && <p><span className="font-medium">Size:</span> {lead.company_size} employees</p>}
                  {lead.company_domain && (
                    <p>
                      <span className="font-medium">Website:</span>{" "}
                      <a href={`https://${lead.company_domain}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                        {lead.company_domain}
                      </a>
                    </p>
                  )}
                  {lead.company_summary && <p className="text-muted-foreground mt-2">{lead.company_summary}</p>}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">No company data available (personal email)</p>
              )}
            </CardContent>
          </Card>

          {/* AI Pitch */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">AI-Generated Pitch</CardTitle>
            </CardHeader>
            <CardContent>
              <PitchCard pitch={lead.ai_pitch} />
            </CardContent>
          </Card>

          {/* Score Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Score Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ScoreBreakdown
                behaviorScore={lead.behavior_score}
                firmographicScore={lead.firmographic_score}
                emailScore={lead.email_quality_score}
                finalScore={lead.final_score}
              />
            </CardContent>
          </Card>
        </div>

        {/* Right column - 40% */}
        <div className="col-span-2 space-y-6">
          {/* Behavioral Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Behavioral Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <BehaviorTimeline events={lead.events} />
            </CardContent>
          </Card>

          {/* Meta Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Details</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="font-medium capitalize">{lead.status}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Email type</dt>
                  <dd>{lead.is_personal_email ? "Personal" : "Business"}</dd>
                </div>
                {lead.notified_at && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">Notified</dt>
                    <dd>{new Date(lead.notified_at).toLocaleDateString()}</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Created</dt>
                  <dd>{new Date(lead.created_at).toLocaleDateString()}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
