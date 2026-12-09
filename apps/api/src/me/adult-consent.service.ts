import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common"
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
  constructor(private readonly supabase: SupabaseService) {}

  record = async (userId: string, body: unknown): Promise<AdultConsentResult> => {
    const client = this.supabase.client
    if (!client) {
      throw new ServiceUnavailableException("Supabase 시크릿 키가 없습니다.")
    }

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

    const existing = await client
      .from("profiles")
      .select("birth_date, adult_consent_at")
      .eq("id", userId)
      .maybeSingle()

    if (existing.error) {
      throw new ServiceUnavailableException("프로필을 확인하지 못했습니다.")
    }

    const row = existing.data as ProfileRow | null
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
    const saved = await client.from("profiles").upsert({
      id: userId,
      birth_date: birthDate,
      adult_consent_at: adultConsentAt,
    })

    if (saved.error) {
      throw new ServiceUnavailableException("성인 확인을 저장하지 못했습니다.")
    }

    return { id: userId, adultConsentAt, alreadyConsented: false }
  }

  findConsentAt = async (userId: string) => {
    const client = this.supabase.client
    if (!client) return null

    const result = await client
      .from("profiles")
      .select("adult_consent_at")
      .eq("id", userId)
      .maybeSingle()

    if (result.error || !result.data) return null
    return (result.data as { adult_consent_at: string | null }).adult_consent_at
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
