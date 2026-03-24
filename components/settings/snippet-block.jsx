"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Copy, Check } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

export function SnippetBlock({ snippetKey, lastEventAt }) {
  const [copied, setCopied] = useState(false)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://app.leadforgeai.com"
  const snippet = `<script src="${appUrl}/t.js" data-key="${snippetKey}"></script>`

  function handleCopy() {
    navigator.clipboard.writeText(snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium mb-2">Your Tracking Snippet</h3>
        <p className="text-xs text-muted-foreground mb-3">
          Paste this before the closing &lt;/body&gt; tag on your website.
        </p>
        <div className="relative">
          <pre className="rounded-lg bg-muted p-4 text-xs font-mono overflow-x-auto">
            {snippet}
          </pre>
          <Button
            variant="outline"
            size="sm"
            className="absolute top-2 right-2"
            onClick={handleCopy}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2 text-sm">
        <div className={`h-2 w-2 rounded-full ${lastEventAt ? "bg-green-500" : "bg-muted-foreground"}`} />
        {lastEventAt ? (
          <span className="text-muted-foreground">
            Last event received {formatDistanceToNow(new Date(lastEventAt), { addSuffix: true })}
          </span>
        ) : (
          <span className="text-muted-foreground">No events yet — install the snippet to start tracking</span>
        )}
      </div>
    </div>
  )
}
