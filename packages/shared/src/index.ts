export { brand, BRAND_NAME, BRAND_NAME_EN, BRAND_TAGLINE } from "./brand"
export { colors, type BrandColorToken } from "./colors"
export {
  WORK_EMAIL_CODE_LENGTH,
  WORK_EMAIL_CODE_TTL_MS,
  WORK_EMAIL_MAX_ATTEMPTS,
  WORK_EMAIL_MAX_SENDS,
  WORK_EMAIL_SEND_WINDOW_MS,
  WORK_EMAIL_RESEND_COOLDOWN_MS,
  WORK_VERIFICATION_TTL_MS,
  PERSONAL_EMAIL_DOMAINS,
  normalizeEmail,
  readEmailDomain,
  isPersonalEmailDomain,
  maskEmail,
} from "./work-email"
