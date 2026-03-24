import { cn } from "@/lib/utils"

export function ScoreBadge({ score }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
      score >= 70
        ? "bg-primary text-primary-foreground"
        : score >= 40
        ? "bg-primary/15 text-primary"
        : "bg-muted text-muted-foreground"
    )}>
      {score}
    </span>
  )
}
