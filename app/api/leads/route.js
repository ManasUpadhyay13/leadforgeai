import { getAuthOrg } from "@/lib/auth"
import { getLeads } from "@/lib/dashboard"

export async function GET(request) {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const tier = searchParams.get("tier") || "all"
  const page = parseInt(searchParams.get("page") || "1")

  const result = await getLeads(org.id, { tier, page })
  return Response.json(result)
}
