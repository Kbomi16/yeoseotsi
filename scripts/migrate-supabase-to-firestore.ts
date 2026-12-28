/**
 * Supabase Auth 사용자와 profiles 행을 Firebase Auth / Firestore로 옮기는 일회성 스크립트.
 *
 * 기본은 dry-run이다. 실제 쓰기는 --apply 일 때만 한다.
 * 이 파일을 저장소 작업 중에 실행하지 않는다.
 *
 * 한계:
 * - Firebase Auth importUsers는 bcrypt 해시를 받을 수 있다. Supabase encrypted_password가
 *   bcrypt이면 비밀번호를 유지할 수 있다. 해시가 없거나 다른 알고리즘이면 비밀번호 재설정이 필요하다.
 * - 소셜 로그인 제공자 연결 정보는 Firebase 쪽 제공자 설정과 1:1로 옮겨지지 않을 수 있다.
 * - 기존 Supabase 세션과 JWT는 Firebase에서 쓸 수 없다. 이전 후 다시 로그인해야 한다.
 * - 사용자 uid는 Supabase UUID를 그대로 써서 Firestore 문서 id와 맞춘다.
 */

import { cert, getApps, initializeApp } from "firebase-admin/app"
import { getAuth, type UserImportRecord } from "firebase-admin/auth"
import { getFirestore } from "firebase-admin/firestore"

type SupabaseUser = {
  id: string
  email?: string | null
  email_confirmed_at?: string | null
  encrypted_password?: string | null
  banned_until?: string | null
}

type ProfileRow = {
  id: string
  birth_date: string | null
  adult_consent_at: string | null
  created_at: string | null
}

const apply = process.argv.includes("--apply")
const dryRun = !apply

const required = (name: string) => {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(`${name}가 없습니다.`)
  }
  return value
}

const normalizePrivateKey = (value: string) => value.trim().replace(/\\n/g, "\n")

const supabaseHeaders = (secret: string) => ({
  apikey: secret,
  Authorization: `Bearer ${secret}`,
})

const fetchJson = async <T>(url: string, secret: string): Promise<T> => {
  const response = await fetch(url, { headers: supabaseHeaders(secret) })
  if (!response.ok) {
    throw new Error(`요청이 실패했습니다: ${response.status}`)
  }
  return (await response.json()) as T
}

const listUsers = async (baseUrl: string, secret: string) => {
  const users: SupabaseUser[] = []
  let page = 1

  while (true) {
    const payload = await fetchJson<{ users?: SupabaseUser[] }>(
      `${baseUrl}/auth/v1/admin/users?page=${page}&per_page=200`,
      secret,
    )
    const batch = payload.users ?? []
    users.push(...batch)
    if (batch.length < 200) break
    page += 1
  }

  return users
}

const listProfiles = async (baseUrl: string, secret: string) =>
  fetchJson<ProfileRow[]>(
    `${baseUrl}/rest/v1/profiles?select=id,birth_date,adult_consent_at,created_at`,
    secret,
  )

const toImportRecord = (user: SupabaseUser): UserImportRecord | null => {
  if (!user.id) return null

  const record: UserImportRecord = {
    uid: user.id,
    email: user.email ?? undefined,
    emailVerified: Boolean(user.email_confirmed_at),
    disabled: Boolean(user.banned_until),
  }

  if (user.encrypted_password) {
    record.passwordHash = Buffer.from(user.encrypted_password, "utf8")
  }

  return record
}

const initFirebase = () => {
  const projectId = required("FIREBASE_PROJECT_ID")
  if (getApps()[0]) return

  initializeApp({
    credential: cert({
      projectId,
      clientEmail: required("FIREBASE_CLIENT_EMAIL"),
      privateKey: normalizePrivateKey(required("FIREBASE_PRIVATE_KEY")),
    }),
    projectId,
  })
}

const main = async () => {
  const supabaseUrl = required("MIGRATION_SUPABASE_URL").replace(/\/$/, "")
  const supabaseSecret = required("MIGRATION_SUPABASE_SECRET_KEY")

  const users = await listUsers(supabaseUrl, supabaseSecret)
  const profiles = await listProfiles(supabaseUrl, supabaseSecret)
  const importRecords = users
    .map(toImportRecord)
    .filter((record): record is UserImportRecord => record !== null)
  const usersWithHash = importRecords.filter((record) => record.passwordHash).length

  console.log(dryRun ? "모드: dry-run (쓰지 않음)" : "모드: apply")
  console.log(`대상 사용자: ${users.length}`)
  console.log(`비밀번호 해시가 있는 사용자: ${usersWithHash}`)
  console.log(`대상 프로필: ${profiles.length}`)
  console.log(
    "사용자 uid 예시:",
    users.slice(0, 5).map((user) => user.id).join(", ") || "(없음)",
  )
  console.log(
    "프로필 id 예시:",
    profiles.slice(0, 5).map((profile) => profile.id).join(", ") || "(없음)",
  )

  if (dryRun) {
    console.log("실제 이전을 하려면 --apply 를 붙여 다시 실행하세요.")
    return
  }

  initFirebase()
  const auth = getAuth()
  const firestore = getFirestore()

  for (let index = 0; index < importRecords.length; index += 1000) {
    const batch = importRecords.slice(index, index + 1000)
    const result = await auth.importUsers(batch, {
      hash: { algorithm: "BCRYPT" },
    })
    console.log(
      `Auth importUsers ${index + 1}-${index + batch.length}: 성공 ${result.successCount}, 실패 ${result.failureCount}`,
    )
  }

  let written = 0
  for (const profile of profiles) {
    await firestore.collection("profiles").doc(profile.id).set(
      {
        birthDate: profile.birth_date,
        adultConsentAt: profile.adult_consent_at,
        createdAt: profile.created_at ?? new Date().toISOString(),
      },
      { merge: true },
    )
    written += 1
  }

  console.log(`Firestore profiles 기록: ${written}`)
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : "이전 스크립트가 실패했습니다."
  console.error(message)
  process.exitCode = 1
})
