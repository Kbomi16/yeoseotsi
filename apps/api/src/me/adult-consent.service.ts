import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  ServiceUnavailableException,
} from "@nestjs/common"
import { FirebaseAdminService } from "../firebase/firebase-admin.service"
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

type ProfileDoc = {
  birthDate?: string | null
  adultConsentAt?: string | null
  createdAt?: string | null
}

const UNDERAGE_MESSAGE = "만 19세 이상만 가입할 수 있어요."
const PROFILES = "profiles"

@Injectable()
export class AdultConsentService {
  constructor(private readonly firebase: FirebaseAdminService) {}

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

    const ref = this.firebase.firestore.collection(PROFILES).doc(userId)

    try {
      const existing = await ref.get()
      const row = (existing.data() ?? null) as ProfileDoc | null
      if (row?.adultConsentAt) {
        if (row.birthDate && row.birthDate !== birthDate) {
          throw new ConflictException("이미 성인 확인을 마친 계정입니다.")
        }
        return {
          id: userId,
          adultConsentAt: row.adultConsentAt,
          alreadyConsented: true,
        }
      }

      const adultConsentAt = new Date().toISOString()
      await ref.set(
        {
          birthDate,
          adultConsentAt,
          createdAt: row?.createdAt ?? new Date().toISOString(),
        },
        { merge: true },
      )

      return { id: userId, adultConsentAt, alreadyConsented: false }
    } catch (error) {
      if (
        error instanceof ConflictException ||
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error
      }
      throw new ServiceUnavailableException("성인 확인을 저장하지 못했습니다.")
    }
  }

  findConsentAt = async (userId: string) => {
    try {
      const snapshot = await this.firebase.firestore
        .collection(PROFILES)
        .doc(userId)
        .get()
      if (!snapshot.exists) return null
      const adultConsentAt = snapshot.data()?.adultConsentAt
      return typeof adultConsentAt === "string" ? adultConsentAt : null
    } catch {
      return null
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
