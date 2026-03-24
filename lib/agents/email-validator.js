import dns from "dns/promises"
import { disposableEmailDomains } from "./disposable-emails"

const personalDomains = new Set([
  "gmail.com", "yahoo.com", "outlook.com", "hotmail.com",
  "aol.com", "icloud.com", "protonmail.com", "zoho.com",
  "yandex.com", "mail.com", "live.com", "msn.com",
])

export async function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    return { valid: false, is_personal: false, disposable: false, mx_valid: false, score: 0 }
  }

  const domain = email.split("@")[1].toLowerCase()
  const disposable = disposableEmailDomains.has(domain)
  const isPersonal = personalDomains.has(domain)

  let mxValid = false
  try {
    const records = await dns.resolveMx(domain)
    mxValid = records && records.length > 0
  } catch {
    mxValid = false
  }

  let score = 0
  if (disposable || !mxValid) {
    score = 0
  } else if (isPersonal) {
    score = 50
  } else {
    score = 100
  }

  return {
    valid: !disposable && mxValid,
    is_personal: isPersonal,
    disposable,
    mx_valid: mxValid,
    score,
  }
}
