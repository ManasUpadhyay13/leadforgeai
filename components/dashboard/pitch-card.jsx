"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Copy, Check } from "lucide-react"

export function PitchCard({ pitch }) {
  const [copied, setCopied] = useState(false)

  if (!pitch) {
    return (
      <p className="text-sm text-muted-foreground italic">
        No pitch generated (lead score below threshold)
      </p>
    )
  }

  function handleCopy() {
    navigator.clipboard.writeText(pitch)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative">
      <div className="prose prose-sm max-w-none text-sm leading-relaxed whitespace-pre-wrap">
        {pitch}
      </div>
      <Button variant="outline" size="sm" className="mt-3" onClick={handleCopy}>
        {copied ? <Check className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
        {copied ? "Copied" : "Copy Pitch"}
      </Button>
    </div>
  )
}
