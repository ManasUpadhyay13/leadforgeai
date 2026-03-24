import { createServiceClient } from "@/lib/supabase"

export async function getOrgBySnippetKey(snippetKey) {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from("tracking_snippets")
    .select("org_id, organizations(*)")
    .eq("snippet_key", snippetKey)
    .single()

  if (error) return null
  return data
}

export async function upsertVisitor(orgId, fingerprint, context = {}) {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from("visitors")
    .upsert(
      {
        org_id: orgId,
        fingerprint,
        last_seen: new Date().toISOString(),
        geo_location: context.geo || null,
        device: context.device || null,
        browser: context.browser || null,
        referrer: context.referrer || null,
        utm_source: context.utm_source || null,
        utm_medium: context.utm_medium || null,
        utm_campaign: context.utm_campaign || null,
      },
      { onConflict: "org_id,fingerprint" }
    )
    .select()
    .single()

  if (error) throw error
  return data
}

export async function insertEvents(visitorId, events) {
  const supabase = createServiceClient()
  const rows = events.map((e) => ({
    visitor_id: visitorId,
    event_type: e.type,
    page_url: e.url || null,
    metadata: e.metadata || null,
    timestamp: e.timestamp || new Date().toISOString(),
  }))

  const { error } = await supabase.from("visitor_events").insert(rows)
  if (error) throw error
}
