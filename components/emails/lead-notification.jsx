import {
  Html, Head, Body, Container, Section, Text, Button, Hr, Heading, Preview,
} from "@react-email/components"

export function LeadNotificationEmail({ lead, company, behavior, appUrl }) {
  const tierColors = { hot: "#16A34A", warm: "#D97706", cold: "#DC2626" }
  const tierColor = tierColors[lead.intent_tier] || "#71717A"

  return (
    <Html>
      <Head />
      <Preview>New {lead.intent_tier} lead: {lead.name || lead.email} — Score {lead.final_score}/100</Preview>
      <Body style={{ backgroundColor: "#fafafa", fontFamily: "Inter, system-ui, sans-serif" }}>
        <Container style={{ maxWidth: "520px", margin: "40px auto", background: "#ffffff", borderRadius: "12px", border: "1px solid #e5e5e5", overflow: "hidden" }}>
          {/* Header */}
          <Section style={{ background: "#7C3AED", padding: "20px 24px" }}>
            <Text style={{ color: "#ffffff", fontSize: "16px", fontWeight: "600", margin: "0" }}>
              LeadForge AI
            </Text>
          </Section>

          {/* Content */}
          <Section style={{ padding: "24px" }}>
            {/* Intent badge */}
            <Text style={{
              display: "inline-block",
              background: `${tierColor}18`,
              color: tierColor,
              border: `1px solid ${tierColor}44`,
              borderRadius: "20px",
              padding: "4px 14px",
              fontSize: "13px",
              fontWeight: "600",
              textTransform: "uppercase",
              margin: "0 0 16px",
            }}>
              {lead.intent_tier} Lead
            </Text>

            {/* Lead info */}
            <Heading style={{ fontSize: "20px", fontWeight: "600", color: "#18181B", margin: "0 0 4px" }}>
              {lead.name || "Unknown Name"}
            </Heading>
            <Text style={{ fontSize: "14px", color: "#71717A", margin: "0 0 16px" }}>
              {lead.email}
            </Text>

            {/* Company */}
            {company?.company_name ? (
              <Text style={{ fontSize: "14px", color: "#18181B", margin: "0 0 16px" }}>
                <strong>Company:</strong> {company.company_name}
                {company.industry !== "unknown" ? ` — ${company.industry}` : ""}
                {company.size !== "unknown" ? ` (${company.size} employees)` : ""}
              </Text>
            ) : (
              <Text style={{ fontSize: "14px", color: "#71717A", fontStyle: "italic", margin: "0 0 16px" }}>
                Personal email — no company identified
              </Text>
            )}

            {/* Score */}
            <Text style={{ fontSize: "28px", fontWeight: "700", color: "#7C3AED", margin: "0 0 16px" }}>
              {lead.final_score}/100
            </Text>

            <Hr style={{ borderColor: "#e5e5e5", margin: "16px 0" }} />

            {/* Top signals */}
            <Text style={{ fontSize: "13px", fontWeight: "600", color: "#18181B", margin: "0 0 8px" }}>
              Top Behavioral Signals
            </Text>
            {(behavior?.top_signals || []).map((signal, i) => (
              <Text key={i} style={{ fontSize: "13px", color: "#71717A", margin: "0 0 4px", paddingLeft: "12px" }}>
                {signal}
              </Text>
            ))}

            <Hr style={{ borderColor: "#e5e5e5", margin: "16px 0" }} />

            {/* CTA */}
            <Button
              href={`${appUrl}/leads/${lead.id}`}
              style={{
                background: "#7C3AED",
                color: "#ffffff",
                borderRadius: "8px",
                padding: "12px 24px",
                fontSize: "14px",
                fontWeight: "500",
                textDecoration: "none",
                textAlign: "center",
                display: "block",
              }}
            >
              View Full Details
            </Button>
          </Section>

          {/* Footer */}
          <Section style={{ padding: "16px 24px", background: "#fafafa", borderTop: "1px solid #e5e5e5" }}>
            <Text style={{ fontSize: "11px", color: "#a1a1aa", margin: "0", textAlign: "center" }}>
              You're receiving this because you have notifications enabled in LeadForge AI.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}
