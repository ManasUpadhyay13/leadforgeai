import { getAuthOrg } from "@/lib/auth"
import { getNotificationSettings, updateNotificationSettings } from "@/lib/dashboard"

export async function GET() {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const settings = await getNotificationSettings(org.id)
  return Response.json(settings)
}

export async function PATCH(request) {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json()
  const allowed = ["notification_email", "min_score_threshold", "notifications_paused"]
  const update = {}
  for (const key of allowed) {
    if (body[key] !== undefined) update[key] = body[key]
  }

  await updateNotificationSettings(org.id, update)
  return Response.json({ ok: true })
}
