import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function ConversionFunnel({ data }) {
  const stages = [
    { key: "new", label: "New", color: "#7C3AED" },
    { key: "contacted", label: "Contacted", color: "#6D28D9" },
    { key: "qualified", label: "Qualified", color: "#5B21B6" },
  ]

  const maxCount = Math.max(...stages.map((s) => data[s.key] || 0), 1)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Conversion Funnel</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {stages.map((stage, i) => {
            const count = data[stage.key] || 0
            const prevCount = i > 0 ? (data[stages[i - 1].key] || 0) : count
            const rate = prevCount > 0 ? Math.round((count / prevCount) * 100) : 0

            return (
              <div key={stage.key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium">{stage.label}</span>
                  <span className="text-sm text-muted-foreground">
                    {count} {i > 0 && `(${rate}%)`}
                  </span>
                </div>
                <div className="h-6 w-full rounded bg-muted overflow-hidden">
                  <div
                    className="h-full rounded transition-all"
                    style={{
                      width: `${(count / maxCount) * 100}%`,
                      backgroundColor: stage.color,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
