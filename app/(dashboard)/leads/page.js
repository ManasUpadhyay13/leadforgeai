import { getAuthOrg } from "@/lib/auth"
import { getLeads } from "@/lib/dashboard"
import { redirect } from "next/navigation"
import { LeadsPageClient } from "./leads-client"

export default async function LeadsPage({ searchParams }) {
  const org = await getAuthOrg()
  if (!org) redirect("/sign-in")

  const sp = await searchParams
  const tier = sp.tier || "all"
  const page = parseInt(sp.page || "1")

  const { leads, total } = await getLeads(org.id, { tier, page })

  const tierCounts = { all: total, hot: 0, warm: 0, cold: 0 }
  leads.forEach((l) => {
    if (l.intent_tier) tierCounts[l.intent_tier]++
  })

  return <LeadsPageClient leads={leads} total={total} tierCounts={tierCounts} currentTier={tier} />
}
