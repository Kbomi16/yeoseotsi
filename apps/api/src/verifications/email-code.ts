import { createHash, randomInt, timingSafeEqual } from "node:crypto"
import { WORK_EMAIL_CODE_LENGTH } from "@workspace/shared"

export const createEmailCode = () =>
  randomInt(0, 10 ** WORK_EMAIL_CODE_LENGTH)
    .toString()
    .padStart(WORK_EMAIL_CODE_LENGTH, "0")

export const hashSecret = (pepper: string, value: string) =>
  createHash("sha256").update(`${pepper}:${value}`).digest("hex")

export const hashEmailCode = (pepper: string, userId: string, code: string) =>
  hashSecret(pepper, `${userId}:${code}`)

export const hashWorkEmail = (pepper: string, email: string) =>
  hashSecret(pepper, email)

export const hashesMatch = (left: string, right: string) => {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  if (leftBuffer.length !== rightBuffer.length) return false
  return timingSafeEqual(leftBuffer, rightBuffer)
}

export const isSixDigitCode = (value: unknown): value is string =>
  typeof value === "string" && /^\d{6}$/.test(value)
