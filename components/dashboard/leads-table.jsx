"use client"

import { useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import { IntentBadge } from "./intent-badge"
import { ScoreBadge } from "./score-badge"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"

export function LeadsTable({ leads }) {
  const router = useRouter()

  if (!leads?.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border bg-card py-16">
        <p className="text-sm text-muted-foreground">No leads yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Install the tracking snippet to start capturing leads
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-xl border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="text-xs font-medium uppercase tracking-wide">Contact</TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide">Company</TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide w-[80px]">Score</TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide w-[80px]">Intent</TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide">Source</TableHead>
            <TableHead className="text-xs font-medium uppercase tracking-wide w-[100px]">Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow
              key={lead.id}
              className="cursor-pointer hover:bg-muted/30 transition-colors"
              onClick={() => router.push(`/leads/${lead.id}`)}
            >
              <TableCell>
                <div className="font-medium text-sm">{lead.name || "Unknown"}</div>
                <div className="text-xs text-muted-foreground">{lead.email}</div>
              </TableCell>
              <TableCell>
                {lead.company_name ? (
                  <span className="text-sm">{lead.company_name}</span>
                ) : (
                  <span className="text-sm text-muted-foreground italic">Unknown</span>
                )}
              </TableCell>
              <TableCell>
                <ScoreBadge score={lead.final_score ?? 0} />
              </TableCell>
              <TableCell>
                {lead.intent_tier && <IntentBadge tier={lead.intent_tier} />}
              </TableCell>
              <TableCell>
                <span className="text-xs text-muted-foreground">
                  {lead.form_data?.utm_source || "Direct"}
                </span>
              </TableCell>
              <TableCell>
                <span className="text-xs text-muted-foreground">
                  {lead.created_at
                    ? formatDistanceToNow(new Date(lead.created_at), { addSuffix: true })
                    : "—"}
                </span>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
