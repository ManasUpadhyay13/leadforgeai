"use client"

import { OrganizationSwitcher } from "@clerk/nextjs"

export function OrgSwitcher() {
  return (
    <OrganizationSwitcher
      appearance={{
        elements: {
          rootBox: "w-full",
          organizationSwitcherTrigger:
            "w-full justify-between rounded-lg border px-3 py-2 text-sm",
        },
      }}
      afterCreateOrganizationUrl="/leads"
      afterSelectOrganizationUrl="/leads"
    />
  )
}
