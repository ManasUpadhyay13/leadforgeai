import { createServiceClient } from "@/lib/supabase"
import { randomBytes } from "crypto"

export async function createOrganization(clerkOrgId, name) {
  const supabase = createServiceClient()
  const snippetKey = `snp_${randomBytes(16).toString("hex")}`

  const { data: org, error: orgError } = await supabase
    .from("organizations")
    .insert({ clerk_org_id: clerkOrgId, name })
    .select()
    .single()

  if (orgError) throw orgError

  const { error: snippetError } = await supabase
    .from("tracking_snippets")
    .insert({ org_id: org.id, snippet_key: snippetKey })

  if (snippetError) throw snippetError

  return org
}

export async function getOrgByClerkId(clerkOrgId) {
  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from("organizations")
    .select("*")
    .eq("clerk_org_id", clerkOrgId)
    .single()

  if (error) return null
  return data
}

export async function deleteOrganization(clerkOrgId) {
  const supabase = createServiceClient()
  const { error } = await supabase
    .from("organizations")
    .delete()
    .eq("clerk_org_id", clerkOrgId)

  if (error) throw error
}
