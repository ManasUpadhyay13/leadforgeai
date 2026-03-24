import { createServiceClient } from "@/lib/supabase"
import { getOrgBySnippetKey, upsertVisitor } from "@/lib/tracking"
import { inngest } from "@/lib/inngest"
import { corsHeaders } from "../cors"

export async function OPTIONS(request) {
  return new Response(null, { headers: corsHeaders(request.headers.get("origin")) })
}

export async function POST(request) {
  const headers = corsHeaders(request.headers.get("origin"))
  try {
    const body = await request.json()
    const { key, fingerprint, email, name, form_data, context } = body

    if (!key || !fingerprint || !email) {
      return Response.json({ error: "Missing required fields" }, { status: 400, headers })
    }

    const snippet = await getOrgBySnippetKey(key)
    if (!snippet) {
      return Response.json({ error: "Invalid snippet key" }, { status: 401, headers })
    }

    const visitor = await upsertVisitor(snippet.org_id, fingerprint, context)

    const supabase = createServiceClient()
    const { data: lead, error } = await supabase
      .from("leads")
      .insert({
        org_id: snippet.org_id,
        visitor_id: visitor.id,
        email,
        name: name || null,
        form_data: form_data || null,
        status: "new",
      })
      .select()
      .single()

    if (error) throw error

    // Trigger AI pipeline via Inngest
    await inngest.send({
      name: "lead/created",
      data: { leadId: lead.id, orgId: snippet.org_id },
    })

    return Response.json({ ok: true, leadId: lead.id }, { headers })
  } catch (error) {
    console.error("Track lead error:", error)
    return Response.json({ error: "Internal error" }, { status: 500, headers })
  }
}
