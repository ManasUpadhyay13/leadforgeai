import { getAuthOrg } from "@/lib/auth"
import { getAnalyticsOverview } from "@/lib/dashboard"

export async function GET(request) {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const days = parseInt(searchParams.get("days") || "30")

  const data = await getAnalyticsOverview(org.id, days)
  return Response.json(data)
}
