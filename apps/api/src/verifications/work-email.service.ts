import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import {
  WORK_EMAIL_CODE_TTL_MS,
  WORK_EMAIL_MAX_ATTEMPTS,
  WORK_EMAIL_MAX_SENDS,
  WORK_EMAIL_RESEND_COOLDOWN_MS,
  WORK_EMAIL_SEND_WINDOW_MS,
  WORK_VERIFICATION_TTL_MS,
  isPersonalEmailDomain,
  normalizeEmail,
  readEmailDomain,
} from "@workspace/shared"
import { DevStoreService } from "../dev/dev-store.service"
import { MailService } from "../mail/mail.service"
import { SupabaseService } from "../supabase/supabase.service"
import {
  createEmailCode,
  hashEmailCode,
  hashesMatch,
  hashWorkEmail,
  isSixDigitCode,
} from "./email-code"

type EmailCodeRow = {
  email_normalized: string
  code_hash: string
  expires_at: string
  attempts: number
  sent_count: number
  send_window_started_at: string
  last_sent_at: string
}

type WorkVerificationRow = {
  user_id?: string
  company_domain: string
  email_hash?: string
  verified_at: string
  expires_at: string | null
}

export type WorkVerificationStatus = {
  workVerified: boolean
  companyDomain: string | null
  workVerifiedAt: string | null
}

const PERSONAL_EMAIL_MESSAGE = "개인 메일로는 재직을 확인할 수 없어요."
const ADULT_REQUIRED_MESSAGE = "성인 확인을 먼저 마쳐 주세요."

@Injectable()
export class WorkEmailService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
    private readonly devStore: DevStoreService,
  ) {}

  sendCode = async (userId: string, body: unknown) => {
    const pepper = this.requirePepper()
    await this.requireAdultConsent(userId)

    const existingVerification = await this.findVerification(userId)
    if (existingVerification.workVerified) {
      throw new ConflictException("이미 재직 인증을 마친 계정입니다.")
    }

    const email = normalizeEmail(readEmail(body))
    if (!email) {
      throw new BadRequestException("회사 이메일을 확인해 주세요.")
    }

    const domain = readEmailDomain(email)
    if (!domain) {
      throw new BadRequestException("회사 이메일을 확인해 주세요.")
    }

    if (await this.isBlockedDomain(domain)) {
      throw new BadRequestException(PERSONAL_EMAIL_MESSAGE)
    }

    const emailHash = hashWorkEmail(pepper, email)
    const taken = await this.findVerificationByEmailHash(emailHash)
    if (taken?.user_id && taken.user_id !== userId) {
      throw new ConflictException("이미 다른 계정에서 인증한 회사 이메일입니다.")
    }

    const current = await this.findCode(userId)
    const now = Date.now()
    const windowStartedAt = current
      ? Date.parse(current.send_window_started_at)
      : now
    const windowExpired =
      !current || now - windowStartedAt >= WORK_EMAIL_SEND_WINDOW_MS
    const sentCount = windowExpired ? 0 : current.sent_count

    if (
      current &&
      now - Date.parse(current.last_sent_at) < WORK_EMAIL_RESEND_COOLDOWN_MS
    ) {
      throw new HttpException(
        "잠시 뒤에 다시 받아 주세요.",
        HttpStatus.TOO_MANY_REQUESTS,
      )
    }
    if (sentCount >= WORK_EMAIL_MAX_SENDS) {
      throw new HttpException(
        "인증 코드 발송 횟수를 넘었습니다. 잠시 뒤에 다시 시도해 주세요.",
        HttpStatus.TOO_MANY_REQUESTS,
      )
    }

    const code = createEmailCode()
    const expiresAt = new Date(now + WORK_EMAIL_CODE_TTL_MS).toISOString()
    await this.writeCode(userId, {
      email_normalized: email,
      code_hash: hashEmailCode(pepper, userId, code),
      expires_at: expiresAt,
      attempts: 0,
      sent_count: sentCount + 1,
      send_window_started_at: windowExpired
        ? new Date(now).toISOString()
        : (current?.send_window_started_at ?? new Date(now).toISOString()),
      last_sent_at: new Date(now).toISOString(),
    })

    await this.mail.sendWorkEmailCode(email, code)

    return {
      expiresAt,
      sentCount: sentCount + 1,
      remainingSends: WORK_EMAIL_MAX_SENDS - (sentCount + 1),
    }
  }

  confirmCode = async (userId: string, body: unknown) => {
    const pepper = this.requirePepper()
    await this.requireAdultConsent(userId)

    const existingVerification = await this.findVerification(userId)
    if (existingVerification.workVerified) {
      return existingVerification
    }

    const code = readCode(body)
    if (!isSixDigitCode(code)) {
      throw new BadRequestException("인증 코드 6자리를 입력해 주세요.")
    }

    const current = await this.findCode(userId)
    if (!current) {
      throw new BadRequestException("인증 코드를 먼저 받아 주세요.")
    }

    if (current.attempts >= WORK_EMAIL_MAX_ATTEMPTS) {
      throw new HttpException(
        "인증 시도 횟수를 넘었습니다. 코드를 다시 받아 주세요.",
        HttpStatus.TOO_MANY_REQUESTS,
      )
    }

    if (Date.parse(current.expires_at) <= Date.now()) {
      throw new BadRequestException("인증 코드가 만료되었습니다.")
    }

    const matched = hashesMatch(
      current.code_hash,
      hashEmailCode(pepper, userId, code),
    )
    if (!matched) {
      const attempts = current.attempts + 1
      await this.writeCode(userId, { ...current, attempts })
      if (attempts >= WORK_EMAIL_MAX_ATTEMPTS) {
        throw new HttpException(
          "인증 시도 횟수를 넘었습니다. 코드를 다시 받아 주세요.",
          HttpStatus.TOO_MANY_REQUESTS,
        )
      }
      throw new BadRequestException("인증 코드가 일치하지 않습니다.")
    }

    const verifiedAt = new Date().toISOString()
    const expiresAt = new Date(
      Date.now() + WORK_VERIFICATION_TTL_MS,
    ).toISOString()
    const companyDomain = readEmailDomain(current.email_normalized)
    await this.writeVerification({
      user_id: userId,
      company_domain: companyDomain ?? "",
      email_hash: hashWorkEmail(pepper, current.email_normalized),
      verified_at: verifiedAt,
      expires_at: expiresAt,
    })
    await this.deleteCode(userId)

    return {
      workVerified: true,
      companyDomain,
      workVerifiedAt: verifiedAt,
    }
  }

  findVerification = async (
    userId: string,
  ): Promise<WorkVerificationStatus> => {
    const row = await this.readVerification(userId)
    if (!row) {
      return { workVerified: false, companyDomain: null, workVerifiedAt: null }
    }
    if (row.expires_at && Date.parse(row.expires_at) <= Date.now()) {
      return { workVerified: false, companyDomain: null, workVerifiedAt: null }
    }
    return {
      workVerified: true,
      companyDomain: row.company_domain,
      workVerifiedAt: row.verified_at,
    }
  }

  private requirePepper = () => {
    const pepper = this.config.get<string>("EMAIL_HASH_PEPPER")?.trim()
    if (!pepper) {
      throw new ServiceUnavailableException("이메일 해시 설정이 없습니다.")
    }
    return pepper
  }

  private requireAdultConsent = async (userId: string) => {
    const consented = await this.readAdultConsentAt(userId)
    if (!consented) {
      throw new ForbiddenException(ADULT_REQUIRED_MESSAGE)
    }
  }

  private readAdultConsentAt = async (userId: string) => {
    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      const profile = await this.devStore.readProfile(userId)
      return profile?.adult_consent_at ?? null
    }

    const result = await client
      .from("profiles")
      .select("adult_consent_at")
      .eq("id", userId)
      .maybeSingle()
    if (result.error) {
      throw new ServiceUnavailableException("성인 확인을 조회하지 못했습니다.")
    }
    return (
      (result.data as { adult_consent_at: string | null } | null)
        ?.adult_consent_at ?? null
    )
  }

  private isBlockedDomain = async (domain: string) => {
    if (isPersonalEmailDomain(domain)) return true

    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      return (this.devStore.blockedDomains() as readonly string[]).includes(
        domain,
      )
    }

    const result = await client
      .from("blocked_domains")
      .select("domain")
      .eq("domain", domain)
      .maybeSingle()
    if (result.error) {
      throw new ServiceUnavailableException("차단 도메인을 확인하지 못했습니다.")
    }
    return Boolean(result.data)
  }

  private findCode = async (userId: string) => {
    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      return this.devStore.readEmailCode(userId)
    }

    const result = await client
      .from("email_codes")
      .select(
        "email_normalized, code_hash, expires_at, attempts, sent_count, send_window_started_at, last_sent_at",
      )
      .eq("user_id", userId)
      .maybeSingle()
    if (result.error) {
      throw new ServiceUnavailableException("인증 코드를 확인하지 못했습니다.")
    }
    return (result.data as EmailCodeRow | null) ?? null
  }

  private writeCode = async (userId: string, row: EmailCodeRow) => {
    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      await this.devStore.writeEmailCode(userId, row)
      return
    }

    const saved = await client.from("email_codes").upsert({
      user_id: userId,
      ...row,
    })
    if (saved.error) {
      throw new ServiceUnavailableException("인증 코드를 저장하지 못했습니다.")
    }
  }

  private deleteCode = async (userId: string) => {
    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      await this.devStore.deleteEmailCode(userId)
      return
    }
    await client.from("email_codes").delete().eq("user_id", userId)
  }

  private readVerification = async (userId: string) => {
    const client = this.supabase.client
    if (!client) {
      if (!this.devStore.enabled) return null
      return this.devStore.readWorkVerification(userId)
    }

    const result = await client
      .from("work_verifications")
      .select("company_domain, verified_at, expires_at")
      .eq("user_id", userId)
      .maybeSingle()
    if (result.error || !result.data) return null
    return result.data as WorkVerificationRow
  }

  private findVerificationByEmailHash = async (emailHash: string) => {
    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      return this.devStore.findWorkVerificationByEmailHash(emailHash)
    }

    const taken = await client
      .from("work_verifications")
      .select("user_id")
      .eq("email_hash", emailHash)
      .maybeSingle()
    if (taken.error) {
      throw new ServiceUnavailableException("재직 인증을 확인하지 못했습니다.")
    }
    return (taken.data as { user_id: string } | null) ?? null
  }

  private writeVerification = async (row: {
    user_id: string
    company_domain: string
    email_hash: string
    verified_at: string
    expires_at: string
  }) => {
    const client = this.supabase.client
    if (!client) {
      this.requireDevStore()
      await this.devStore.writeWorkVerification({
        ...row,
        method: "email",
      })
      return
    }

    const saved = await client.from("work_verifications").upsert({
      user_id: row.user_id,
      company_domain: row.company_domain,
      email_hash: row.email_hash,
      method: "email",
      verified_at: row.verified_at,
      expires_at: row.expires_at,
    })
    if (saved.error) {
      throw new ServiceUnavailableException("재직 인증을 저장하지 못했습니다.")
    }
  }

  private requireDevStore = () => {
    if (!this.devStore.enabled) {
      throw new ServiceUnavailableException("Supabase 시크릿 키가 없습니다.")
    }
  }
}

const readEmail = (body: unknown) => {
  if (!body || typeof body !== "object") return undefined
  return (body as { email?: unknown }).email
}

const readCode = (body: unknown) => {
  if (!body || typeof body !== "object") return undefined
  return (body as { code?: unknown }).code
}
