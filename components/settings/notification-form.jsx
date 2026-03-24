"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"

export function NotificationForm({ settings }) {
  const [email, setEmail] = useState(settings?.notification_email || "")
  const [threshold, setThreshold] = useState(settings?.min_score_threshold ?? 40)
  const [paused, setPaused] = useState(settings?.notifications_paused ?? false)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    setSaving(true)
    await fetch("/api/settings/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notification_email: email,
        min_score_threshold: threshold,
        notifications_paused: paused,
      }),
    })
    setSaving(false)
  }

  return (
    <div className="space-y-6 max-w-md">
      <div className="space-y-2">
        <Label htmlFor="email">Notification Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
        />
      </div>

      <div className="space-y-2">
        <Label>Minimum Score Threshold: {threshold}</Label>
        <p className="text-xs text-muted-foreground">
          Only notify for leads scoring above this value
        </p>
        <Slider
          value={[threshold]}
          onValueChange={(v) => setThreshold(v[0])}
          min={0}
          max={100}
          step={5}
        />
      </div>

      <div className="flex items-center justify-between">
        <div>
          <Label>Pause Notifications</Label>
          <p className="text-xs text-muted-foreground">Temporarily stop all email alerts</p>
        </div>
        <Switch checked={paused} onCheckedChange={setPaused} />
      </div>

      <Button onClick={handleSave} disabled={saving}>
        {saving ? "Saving..." : "Save Settings"}
      </Button>
    </div>
  )
}
