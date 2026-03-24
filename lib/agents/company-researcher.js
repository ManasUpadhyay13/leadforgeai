import { openai } from "@/lib/openai"

export async function researchCompany(email, formData) {
  const domain = email.split("@")[1].toLowerCase()

  const personalDomains = new Set([
    "gmail.com", "yahoo.com", "outlook.com", "hotmail.com",
    "aol.com", "icloud.com", "protonmail.com", "zoho.com",
  ])

  let websiteContent = null
  let companyDomain = null

  if (!personalDomains.has(domain)) {
    companyDomain = domain
    try {
      const response = await fetch(`https://${domain}`, {
        signal: AbortSignal.timeout(10000),
        headers: { "User-Agent": "LeadForge Bot/1.0" },
      })
      if (response.ok) {
        const html = await response.text()
        websiteContent = html
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
          .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .substring(0, 3000)
      }
    } catch {
      // Website fetch failed
    }
  }

  const formCompanyName = formData?.company || formData?.company_name || formData?.organization || null

  if (!companyDomain && !formCompanyName) {
    return null
  }

  const prompt = websiteContent
    ? `Analyze this company website content and extract structured information.

Website domain: ${companyDomain}
Website content: ${websiteContent}

Return a JSON object with:
- company_name: string
- size: string (e.g., "1-10", "11-50", "51-200", "201-500", "500+")
- industry: string
- summary: string (2 sentences about what the company does)
- score: number 0-100 (how likely this is a good B2B lead based on company profile)

Return ONLY valid JSON, no markdown.`
    : `Research this company and provide structured information.

Company name: ${formCompanyName}

Return a JSON object with:
- company_name: string
- size: string (e.g., "1-10", "11-50", "51-200", "201-500", "500+" or "unknown")
- industry: string (or "unknown")
- summary: string (2 sentences about what the company does, or "Unable to determine" if unknown)
- score: number 0-100 (how likely this is a good B2B lead, 30 if unknown)

Return ONLY valid JSON, no markdown.`

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
      max_tokens: 500,
    })

    const content = completion.choices[0].message.content.trim()
    const jsonStr = content.replace(/^```json?\s*/, "").replace(/\s*```$/, "")
    const result = JSON.parse(jsonStr)

    return {
      company_name: result.company_name || formCompanyName || null,
      domain: companyDomain,
      size: result.size || "unknown",
      industry: result.industry || "unknown",
      summary: result.summary || null,
      score: typeof result.score === "number" ? result.score : 30,
    }
  } catch (error) {
    console.error("Company research error:", error)
    return {
      company_name: formCompanyName || null,
      domain: companyDomain,
      size: "unknown",
      industry: "unknown",
      summary: null,
      score: 0,
    }
  }
}
