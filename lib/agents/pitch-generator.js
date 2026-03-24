import { openai } from "@/lib/openai"

export async function generatePitch(lead, companyInfo, behaviorInfo) {
  const prompt = `You are a sales pitch writer. Generate a personalized 3-paragraph sales pitch for a lead based on their profile and behavior.

Lead info:
- Name: ${lead.name || "there"}
- Email: ${lead.email}
- Company: ${companyInfo?.company_name || "Unknown"}
- Industry: ${companyInfo?.industry || "Unknown"}
- Company size: ${companyInfo?.size || "Unknown"}

Their behavior on our website:
- Top signals: ${behaviorInfo.top_signals?.join(", ") || "General browsing"}
- Behavior reasoning: ${behaviorInfo.reasoning || "N/A"}
- Intent score: ${behaviorInfo.score}/100

Write a 3-paragraph pitch:
1. OPENER: Reference their specific website behavior naturally
2. VALUE PROP: Based on their company profile and inferred use case, explain how our product helps them specifically
3. CTA: A clear, low-pressure next step (book a demo, start a free trial, etc.)

Keep it concise, professional, and personalized. No generic filler. Max 200 words total.`

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 400,
    })

    return completion.choices[0].message.content.trim()
  } catch (error) {
    console.error("Pitch generation error:", error)
    return null
  }
}
