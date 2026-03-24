import { getAuthOrg } from "@/lib/auth"
import { updateLeadStatus } from "@/lib/dashboard"

export async function PATCH(request, { params }) {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const { status } = await request.json()

  const validStatuses = ["new", "contacted", "qualified", "disqualified"]
  if (!validStatuses.includes(status)) {
    return Response.json({ error: "Invalid status" }, { status: 400 })
  }

  await updateLeadStatus(org.id, id, status)
  return Response.json({ ok: true })
}
