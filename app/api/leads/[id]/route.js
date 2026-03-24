import { getAuthOrg } from "@/lib/auth"
import { getLeadDetail } from "@/lib/dashboard"

export async function GET(request, { params }) {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const lead = await getLeadDetail(org.id, id)
  if (!lead) return Response.json({ error: "Not found" }, { status: 404 })

  return Response.json(lead)
}
