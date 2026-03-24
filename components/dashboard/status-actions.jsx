"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const statuses = [
  { key: "contacted", label: "Contacted" },
  { key: "qualified", label: "Qualified" },
  { key: "disqualified", label: "Disqualify" },
]

export function StatusActions({ leadId, currentStatus }) {
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function updateStatus(status) {
    setLoading(true)
    await fetch(`/api/leads/${leadId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="flex gap-2">
      {statuses.map((s) => (
        <Button
          key={s.key}
          variant={currentStatus === s.key ? "default" : "outline"}
          size="sm"
          disabled={loading || currentStatus === s.key}
          onClick={() => updateStatus(s.key)}
          className={cn(
            "text-xs",
            s.key === "disqualified" && currentStatus !== s.key && "text-red-600 hover:text-red-700"
          )}
        >
          {s.label}
        </Button>
      ))}
    </div>
  )
}
