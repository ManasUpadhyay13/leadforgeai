"use client"

import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import { LeadsTable } from "@/components/dashboard/leads-table"

const tiers = [
  { key: "all", label: "All" },
  { key: "hot", label: "Hot", color: "bg-green-500/10 text-green-600 border-green-500/20" },
  { key: "warm", label: "Warm", color: "bg-amber-500/10 text-amber-600 border-amber-500/20" },
  { key: "cold", label: "Cold", color: "bg-red-500/10 text-red-600 border-red-500/20" },
]

export function LeadsPageClient({ leads, total, tierCounts, currentTier }) {
  const router = useRouter()

  function setTier(tier) {
    const params = new URLSearchParams()
    if (tier !== "all") params.set("tier", tier)
    router.push(`/leads?${params.toString()}`)
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold">Leads</h1>
          <p className="text-sm text-muted-foreground">{total} leads total</p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 mb-5">
        {tiers.map((t) => (
          <button
            key={t.key}
            onClick={() => setTier(t.key)}
            className={cn(
              "rounded-full border px-3.5 py-1 text-xs font-medium transition-colors",
              currentTier === t.key
                ? t.key === "all"
                  ? "bg-foreground text-background border-foreground"
                  : t.color
                : "bg-card text-muted-foreground border-border hover:bg-muted"
            )}
          >
            {t.label} ({tierCounts[t.key] ?? 0})
          </button>
        ))}
      </div>

      {/* Table */}
      <LeadsTable leads={leads} />
    </div>
  )
}
