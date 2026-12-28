export const WORK_EMAIL_CODE_LENGTH = 6
export const WORK_EMAIL_CODE_TTL_MS = 10 * 60 * 1000
export const WORK_EMAIL_MAX_ATTEMPTS = 5
export const WORK_EMAIL_MAX_SENDS = 5
export const WORK_EMAIL_SEND_WINDOW_MS = 60 * 60 * 1000
export const WORK_EMAIL_RESEND_COOLDOWN_MS = 60 * 1000
export const WORK_VERIFICATION_TTL_MS = 365 * 24 * 60 * 60 * 1000

export const PERSONAL_EMAIL_DOMAINS = [
  "gmail.com",
  "googlemail.com",
  "naver.com",
  "daum.net",
  "hanmail.net",
  "kakao.com",
  "nate.com",
  "outlook.com",
  "hotmail.com",
  "live.com",
  "msn.com",
  "yahoo.com",
  "icloud.com",
  "me.com",
  "mac.com",
  "proton.me",
  "protonmail.com",
  "aol.com",
  "hanmail.com",
] as const

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const normalizeEmail = (value: unknown) => {
  if (typeof value !== "string") return null
  const email = value.trim().toLowerCase()
  if (!EMAIL_PATTERN.test(email) || email.length > 254) return null
  return email
}

export const readEmailDomain = (email: string) => {
  const at = email.lastIndexOf("@")
  if (at < 0 || at === email.length - 1) return null
  return email.slice(at + 1)
}

export const isPersonalEmailDomain = (
  domain: string,
  blocked: readonly string[] = PERSONAL_EMAIL_DOMAINS,
) => blocked.includes(domain.trim().toLowerCase())

export const maskEmail = (email: string) => {
  const normalized = normalizeEmail(email)
  if (!normalized) return ""
  const [local, domain] = normalized.split("@") as [string, string]
  const visible = local.slice(0, 1)
  return `${visible}***@${domain}`
}
