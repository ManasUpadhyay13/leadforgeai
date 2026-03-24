import { getAuthOrg } from "@/lib/auth"
import { getAnalyticsOverview } from "@/lib/dashboard"
import { redirect } from "next/navigation"
import { format, subDays } from "date-fns"
import { LeadVolumeChart } from "@/components/analytics/lead-volume-chart"
import { ConversionFunnel } from "@/components/analytics/conversion-funnel"
import { SourceAttribution } from "@/components/analytics/source-attribution"
import { ScoreDistribution } from "@/components/analytics/score-distribution"

export default async function AnalyticsPage() {
  const org = await getAuthOrg()
  if (!org) redirect("/sign-in")

  const { leads, visitors } = await getAnalyticsOverview(org.id)

  // Lead volume by day
  const volumeByDay = {}
  for (let i = 29; i >= 0; i--) {
    const day = format(subDays(new Date(), i), "MMM dd")
    volumeByDay[day] = 0
  }
  leads.forEach((l) => {
    const day = format(new Date(l.created_at), "MMM dd")
    if (volumeByDay[day] !== undefined) volumeByDay[day]++
  })
  const volumeData = Object.entries(volumeByDay).map(([date, count]) => ({ date, count }))

  // Conversion funnel
  const funnel = { new: 0, contacted: 0, qualified: 0 }
  leads.forEach((l) => {
    if (funnel[l.status] !== undefined) funnel[l.status]++
  })

  // Source attribution
  const sourceMap = {}
  const visitorMap = new Map(visitors.map((v) => [v.id, v]))
  leads.forEach((l) => {
    const visitor = visitorMap.get(l.visitor_id)
    const source = visitor?.utm_source || "Direct"
    sourceMap[source] = (sourceMap[source] || 0) + 1
  })
  const sourceData = Object.entries(sourceMap)
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count)

  // Score distribution
  const ranges = ["0-19", "20-39", "40-59", "60-79", "80-100"]
  const scoreDist = ranges.map((range) => ({ range, count: 0 }))
  leads.forEach((l) => {
    const s = l.final_score ?? 0
    if (s < 20) scoreDist[0].count++
    else if (s < 40) scoreDist[1].count++
    else if (s < 60) scoreDist[2].count++
    else if (s < 80) scoreDist[3].count++
    else scoreDist[4].count++
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold">Analytics</h1>
        <p className="text-sm text-muted-foreground">Last 30 days — {leads.length} leads</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <LeadVolumeChart data={volumeData} />
        <ConversionFunnel data={funnel} />
        <SourceAttribution data={sourceData} />
        <ScoreDistribution data={scoreDist} />
      </div>
    </div>
  )
}
