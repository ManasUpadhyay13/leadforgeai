import { createServiceClient } from "@/lib/supabase"

export async function getLeads(orgId, { tier, page = 1, limit = 50 } = {}) {
  const supabase = createServiceClient()
  let query = supabase
    .from("leads")
    .select("*", { count: "exact" })
    .eq("org_id", orgId)
    .order("created_at", { ascending: false })
    .range((page - 1) * limit, page * limit - 1)

  if (tier && tier !== "all") {
    query = query.eq("intent_tier", tier)
  }

  const { data, count, error } = await query
  if (error) throw error
  return { leads: data, total: count }
}

export async function getLeadDetail(orgId, leadId) {
  const supabase = createServiceClient()

  const { data: lead, error: leadError } = await supabase
    .from("leads")
    .select("*")
    .eq("id", leadId)
    .eq("org_id", orgId)
    .single()

  if (leadError) return null

  let events = []
  if (lead.visitor_id) {
    const { data } = await supabase
      .from("visitor_events")
      .select("*")
      .eq("visitor_id", lead.visitor_id)
      .order("timestamp", { ascending: true })

    events = data || []
  }

  return { ...lead, events }
}

export async function updateLeadStatus(orgId, leadId, status) {
  const supabase = createServiceClient()
  const { error } = await supabase
    .from("leads")
    .update({ status })
    .eq("id", leadId)
    .eq("org_id", orgId)

  if (error) throw error
}

export async function getAnalyticsOverview(orgId, days = 30) {
  const supabase = createServiceClient()
  const since = new Date(Date.now() - days * 86400000).toISOString()

  const { data: leads } = await supabase
    .from("leads")
    .select("id, intent_tier, status, final_score, created_at, visitor_id")
    .eq("org_id", orgId)
    .gte("created_at", since)

  const visitorIds = [...new Set((leads || []).map((l) => l.visitor_id).filter(Boolean))]
  let visitors = []
  if (visitorIds.length > 0) {
    const { data } = await supabase
      .from("visitors")
      .select("id, utm_source, referrer")
      .in("id", visitorIds)

    visitors = data || []
  }

  return { leads: leads || [], visitors }
}

export async function getSnippetInfo(orgId) {
  const supabase = createServiceClient()

  const { data: snippet } = await supabase
    .from("tracking_snippets")
    .select("snippet_key")
    .eq("org_id", orgId)
    .single()

  const { data: lastVisitor } = await supabase
    .from("visitors")
    .select("last_seen")
    .eq("org_id", orgId)
    .order("last_seen", { ascending: false })
    .limit(1)
    .single()

  return {
    snippetKey: snippet?.snippet_key || null,
    lastEventAt: lastVisitor?.last_seen || null,
  }
}

export async function getNotificationSettings(orgId) {
  const supabase = createServiceClient()
  const { data } = await supabase
    .from("organizations")
    .select("notification_email, min_score_threshold, notifications_paused")
    .eq("id", orgId)
    .single()

  return data
}

export async function updateNotificationSettings(orgId, settings) {
  const supabase = createServiceClient()
  const { error } = await supabase
    .from("organizations")
    .update(settings)
    .eq("id", orgId)

  if (error) throw error
}
