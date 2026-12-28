import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common"
import { DevStoreService } from "../dev/dev-store.service"
import { SupabaseService } from "../supabase/supabase.service"
import {
  ADULT_AGE,
  calculateInternationalAge,
  parseBirthDate,
  seoulToday,
} from "./adult-age"

type AdultConsentResult = {
  id: string
  adultConsentAt: string
  alreadyConsented: boolean
}

type ProfileRow = {
  birth_date: string | null
  adult_consent_at: string | null
}

const UNDERAGE_MESSAGE = "만 19세 이상만 가입할 수 있어요."

@Injectable()
export class AdultConsentService {
  constructor(
    private readonly supabase: SupabaseService,
    private readonly devStore: DevStoreService,
  ) {}

  record = async (userId: string, body: unknown): Promise<AdultConsentResult> => {
    const input = readConsentBody(body)
    if (!input.agreed) {
      throw new BadRequestException("만 19세 이상 동의가 필요합니다.")
    }

    const birthDate = parseBirthDate(input.birthDate)
    if (!birthDate || birthDate > seoulToday()) {
      throw new BadRequestException("생년월일을 확인해 주세요.")
    }

    if (calculateInternationalAge(birthDate) < ADULT_AGE) {
      throw new ForbiddenException(UNDERAGE_MESSAGE)
    }

    const row = await this.readProfile(userId)
    if (row?.adult_consent_at) {
      if (row.birth_date && row.birth_date !== birthDate) {
        throw new ConflictException("이미 성인 확인을 마친 계정입니다.")
      }
      return {
        id: userId,
        adultConsentAt: row.adult_consent_at,
        alreadyConsented: true,
      }
    }

    const adultConsentAt = new Date().toISOString()
    await this.writeProfile(userId, {
      birth_date: birthDate,
      adult_consent_at: adultConsentAt,
    })

    return { id: userId, adultConsentAt, alreadyConsented: false }
  }

  findConsentAt = async (userId: string) => {
    const row = await this.readProfile(userId)
    return row?.adult_consent_at ?? null
  }

  private readProfile = async (userId: string): Promise<ProfileRow | null> => {
    const client = this.supabase.client
    if (!client) {
      if (!this.devStore.enabled) {
        throw new ServiceUnavailableException("Supabase 시크릿 키가 없습니다.")
      }
      return this.devStore.readProfile(userId)
    }

    const existing = await client
      .from("profiles")
      .select("birth_date, adult_consent_at")
      .eq("id", userId)
      .maybeSingle()

    if (existing.error) {
      throw new ServiceUnavailableException("프로필을 확인하지 못했습니다.")
    }

    return (existing.data as ProfileRow | null) ?? null
  }

  private writeProfile = async (userId: string, profile: ProfileRow) => {
    const client = this.supabase.client
    if (!client) {
      if (!this.devStore.enabled) {
        throw new ServiceUnavailableException("Supabase 시크릿 키가 없습니다.")
      }
      await this.devStore.writeProfile(userId, profile)
      return
    }

    const saved = await client.from("profiles").upsert({
      id: userId,
      birth_date: profile.birth_date,
      adult_consent_at: profile.adult_consent_at,
    })

    if (saved.error) {
      throw new ServiceUnavailableException("성인 확인을 저장하지 못했습니다.")
    }
  }
}

const readConsentBody = (body: unknown) => {
  if (!body || typeof body !== "object") {
    return { birthDate: undefined, agreed: false }
  }

  const record = body as { birthDate?: unknown; agreed?: unknown }
  return {
    birthDate: record.birthDate,
    agreed: record.agreed === true,
  }
}
