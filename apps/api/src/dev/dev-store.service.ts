import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, resolve } from "node:path"
import { Injectable } from "@nestjs/common"
import { PERSONAL_EMAIL_DOMAINS } from "@workspace/shared"

export type DevProfile = {
  birth_date: string | null
  adult_consent_at: string | null
}

export type DevEmailCode = {
  email_normalized: string
  code_hash: string
  expires_at: string
  attempts: number
  sent_count: number
  send_window_started_at: string
  last_sent_at: string
}

export type DevWorkVerification = {
  user_id: string
  company_domain: string
  email_hash: string
  method: "email" | "badge"
  verified_at: string
  expires_at: string | null
}

type DevStoreData = {
  profiles: Record<string, DevProfile>
  emailCodes: Record<string, DevEmailCode>
  workVerifications: Record<string, DevWorkVerification>
}

const STORE_PATH = resolve(process.cwd(), ".dev-store.json")

const emptyStore = (): DevStoreData => ({
  profiles: {},
  emailCodes: {},
  workVerifications: {},
})

@Injectable()
export class DevStoreService {
  readonly enabled = process.env.NODE_ENV !== "production"

  blockedDomains = () => [...PERSONAL_EMAIL_DOMAINS]

  readProfile = async (userId: string) => {
    const store = await this.read()
    return store.profiles[userId] ?? null
  }

  writeProfile = async (userId: string, profile: DevProfile) => {
    const store = await this.read()
    store.profiles[userId] = profile
    await this.write(store)
  }

  readEmailCode = async (userId: string) => {
    const store = await this.read()
    return store.emailCodes[userId] ?? null
  }

  writeEmailCode = async (userId: string, row: DevEmailCode) => {
    const store = await this.read()
    store.emailCodes[userId] = row
    await this.write(store)
  }

  deleteEmailCode = async (userId: string) => {
    const store = await this.read()
    delete store.emailCodes[userId]
    await this.write(store)
  }

  readWorkVerification = async (userId: string) => {
    const store = await this.read()
    return store.workVerifications[userId] ?? null
  }

  findWorkVerificationByEmailHash = async (emailHash: string) => {
    const store = await this.read()
    return (
      Object.values(store.workVerifications).find(
        (row) => row.email_hash === emailHash,
      ) ?? null
    )
  }

  writeWorkVerification = async (row: DevWorkVerification) => {
    const store = await this.read()
    store.workVerifications[row.user_id] = row
    await this.write(store)
  }

  private read = async (): Promise<DevStoreData> => {
    try {
      const raw = await readFile(STORE_PATH, "utf8")
      return { ...emptyStore(), ...(JSON.parse(raw) as DevStoreData) }
    } catch {
      return emptyStore()
    }
  }

  private write = async (store: DevStoreData) => {
    await mkdir(dirname(STORE_PATH), { recursive: true })
    await writeFile(STORE_PATH, `${JSON.stringify(store, null, 2)}\n`, "utf8")
  }
}
