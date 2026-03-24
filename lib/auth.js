import { auth } from "@clerk/nextjs/server"
import { getOrgByClerkId } from "@/lib/organizations"

export async function getAuthOrg() {
  const { orgId } = await auth()
  if (!orgId) return null
  return getOrgByClerkId(orgId)
}
