import { Progress } from "@/components/ui/progress"

export function ScoreBreakdown({ behaviorScore, firmographicScore, emailScore, finalScore }) {
  const scores = [
    { label: "Behavior", value: behaviorScore ?? 0, weight: "50%" },
    { label: "Firmographic", value: firmographicScore ?? 0, weight: "30%" },
    { label: "Email Quality", value: emailScore ?? 0, weight: "20%" },
  ]

  return (
    <div className="space-y-4">
      {scores.map((s) => (
        <div key={s.label}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium">{s.label}</span>
            <span className="text-sm text-muted-foreground">{s.value}/100 ({s.weight})</span>
          </div>
          <Progress value={s.value} className="h-2" />
        </div>
      ))}
      <div className="pt-2 border-t">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Final Score</span>
          <span className="text-lg font-bold text-primary">{finalScore ?? 0}/100</span>
        </div>
      </div>
    </div>
  )
}
