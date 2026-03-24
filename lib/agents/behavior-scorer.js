import { openai } from "@/lib/openai"
import { createServiceClient } from "@/lib/supabase"

export async function scoreBehavior(visitorId) {
  const supabase = createServiceClient()

  const { data: events, error } = await supabase
    .from("visitor_events")
    .select("*")
    .eq("visitor_id", visitorId)
    .order("timestamp", { ascending: true })

  if (error || !events?.length) {
    return { score: 10, top_signals: ["Single visit, minimal data"], reasoning: "Insufficient behavioral data" }
  }

  const eventSummary = events.map((e) => {
    let desc = `${e.event_type} on ${e.page_url || "unknown page"}`
    if (e.metadata) {
      if (e.metadata.time_on_page) desc += ` (${e.metadata.time_on_page}s)`
      if (e.metadata.depth) desc += ` (scrolled ${e.metadata.depth}%)`
      if (e.metadata.text) desc += ` (clicked: "${e.metadata.text}")`
    }
    return desc
  }).join("\n")

  const uniquePages = [...new Set(events.filter((e) => e.page_url).map((e) => e.page_url))]
  const totalEvents = events.length

  const prompt = `You are a lead scoring AI. Analyze these website visitor behavioral signals and score their purchase intent from 0-100.

Visitor activity (${totalEvents} events across ${uniquePages.length} pages):
${eventSummary}

Scoring guidelines:
- Pricing/demo/contact pages = HIGH intent (70-100)
- Case studies, product pages, multiple visits = MEDIUM-HIGH intent (50-80)
- Blog, about, careers pages = LOW-MEDIUM intent (20-40)
- Single page bounce = LOW intent (5-15)
- Time spent matters: longer = higher intent
- Scroll depth matters: deeper = higher intent
- Return visits significantly boost score

Return a JSON object with:
- score: number 0-100
- top_signals: array of 3 most important signals (short strings)
- reasoning: string (1 sentence explaining the score)

Return ONLY valid JSON, no markdown.`

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 300,
    })

    const content = completion.choices[0].message.content.trim()
    const jsonStr = content.replace(/^```json?\s*/, "").replace(/\s*```$/, "")
    return JSON.parse(jsonStr)
  } catch (error) {
    console.error("Behavior scoring error:", error)
    return { score: 20, top_signals: ["Error during analysis"], reasoning: "Scoring failed, assigned default" }
  }
}
