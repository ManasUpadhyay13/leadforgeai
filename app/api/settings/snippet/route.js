import { getAuthOrg } from "@/lib/auth"
import { getSnippetInfo } from "@/lib/dashboard"

export async function GET() {
  const org = await getAuthOrg()
  if (!org) return Response.json({ error: "Unauthorized" }, { status: 401 })

  const info = await getSnippetInfo(org.id)
  return Response.json(info)
}
