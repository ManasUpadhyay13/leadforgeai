export function computeConsensus(emailResult, companyResult, behaviorResult) {
  if (emailResult.disposable || !emailResult.mx_valid) {
    return {
      final_score: 0,
      intent_tier: "cold",
      disqualified: true,
      reason: emailResult.disposable ? "Disposable email" : "Invalid email domain",
    }
  }

  const behaviorWeight = 0.5
  const firmographicWeight = 0.3
  const emailWeight = 0.2

  const behaviorScore = behaviorResult.score || 0
  const firmographicScore = companyResult?.score || 0
  const emailScore = emailResult.score || 0

  const finalScore = Math.round(
    behaviorScore * behaviorWeight +
    firmographicScore * firmographicWeight +
    emailScore * emailWeight
  )

  let intentTier = "cold"
  if (finalScore >= 70) intentTier = "hot"
  else if (finalScore >= 40) intentTier = "warm"

  return {
    final_score: finalScore,
    intent_tier: intentTier,
    disqualified: false,
    behavior_score: behaviorScore,
    firmographic_score: firmographicScore,
    email_quality_score: emailScore,
  }
}
