import { formatDistanceToNow } from "date-fns"

const eventLabels = {
  pageview: "Viewed",
  pageview_end: "Left",
  scroll: "Scrolled",
  click: "Clicked",
  form_submit: "Submitted form",
}

export function BehaviorTimeline({ events }) {
  if (!events?.length) {
    return <p className="text-sm text-muted-foreground">No behavioral data</p>
  }

  return (
    <div className="space-y-3">
      {events.map((event) => {
        const label = eventLabels[event.event_type] || event.event_type
        let detail = event.page_url || ""
        if (event.metadata?.time_on_page) detail += ` (${event.metadata.time_on_page}s)`
        if (event.metadata?.depth) detail += ` (${event.metadata.depth}%)`
        if (event.metadata?.text) detail += ` "${event.metadata.text}"`

        return (
          <div key={event.id} className="flex items-start gap-3">
            <div className="mt-1.5 h-2 w-2 rounded-full bg-primary flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm">
                <span className="font-medium">{label}</span>{" "}
                <span className="text-muted-foreground">{detail}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(event.timestamp), { addSuffix: true })}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
