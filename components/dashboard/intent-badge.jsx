import { cn } from "@/lib/utils"

const tierStyles = {
  hot: "bg-green-500/10 text-green-600 border-green-500/20",
  warm: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  cold: "bg-red-500/10 text-red-600 border-red-500/20",
}

export function IntentBadge({ tier }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold capitalize",
      tierStyles[tier] || "bg-muted text-muted-foreground"
    )}>
      {tier}
    </span>
  )
}
