import { getOrgBySnippetKey, upsertVisitor, insertEvents } from "@/lib/tracking"
import { corsHeaders } from "../cors"

export async function OPTIONS(request) {
  return new Response(null, { headers: corsHeaders(request.headers.get("origin")) })
}

export async function POST(request) {
  const headers = corsHeaders(request.headers.get("origin"))
  try {
    const body = await request.json()
    const { key, fingerprint, events, context } = body

    if (!key || !fingerprint || !events?.length) {
      return Response.json({ error: "Missing required fields" }, { status: 400, headers })
    }

    const snippet = await getOrgBySnippetKey(key)
    if (!snippet) {
      return Response.json({ error: "Invalid snippet key" }, { status: 401, headers })
    }

    const visitor = await upsertVisitor(snippet.org_id, fingerprint, context)
    await insertEvents(visitor.id, events)

    return Response.json({ ok: true }, { headers })
  } catch (error) {
    console.error("Track events error:", error)
    return Response.json({ error: "Internal error" }, { status: 500, headers })
  }
}
