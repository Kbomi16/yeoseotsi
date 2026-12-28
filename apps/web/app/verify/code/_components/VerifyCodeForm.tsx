"use client"

import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { WORK_EMAIL_CODE_LENGTH, maskEmail } from "@workspace/shared"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  apiUrl,
  readAccessToken,
  readApiMessage,
} from "@/lib/supabase-browser"

const PENDING_EMAIL_KEY = "yeoseotsi.workEmail"
const PENDING_EXPIRES_KEY = "yeoseotsi.workEmailExpiresAt"

const formatRemain = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, "0")}`
}

export default function VerifyCodeForm() {
  const router = useRouter()
  const [code, setCode] = useState("")
  const [email, setEmail] = useState("")
  const [expiresAt, setExpiresAt] = useState("")
  const [now, setNow] = useState(Date.now())
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    const storedEmail = sessionStorage.getItem(PENDING_EMAIL_KEY) ?? ""
    const storedExpires = sessionStorage.getItem(PENDING_EXPIRES_KEY) ?? ""
    if (!storedEmail || !storedExpires) {
      router.replace("/verify")
      return
    }
    setEmail(storedEmail)
    setExpiresAt(storedExpires)
  }, [router])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const remainMs = useMemo(() => {
    if (!expiresAt) return 0
    return Date.parse(expiresAt) - now
  }, [expiresAt, now])

  const handleConfirm = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")

    if (!/^\d{6}$/.test(code)) {
      setMessage("인증 코드 6자리를 입력해 주세요.")
      return
    }

    const token = await readAccessToken()
    if (!token) {
      router.replace("/signup")
      return
    }

    setPending(true)
    try {
      const response = await fetch(`${apiUrl}/verifications/email/confirm`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ code }),
      })
      if (!response.ok) {
        setMessage(await readApiMessage(response, "인증 코드를 확인하지 못했습니다."))
        return
      }
      sessionStorage.removeItem(PENDING_EMAIL_KEY)
      sessionStorage.removeItem(PENDING_EXPIRES_KEY)
      router.push("/verify/done")
    } catch {
      setMessage("인증 코드를 확인하지 못했습니다.")
    } finally {
      setPending(false)
    }
  }

  const handleResend = async () => {
    setMessage("")
    const token = await readAccessToken()
    if (!token) {
      router.replace("/signup")
      return
    }

    setPending(true)
    try {
      const response = await fetch(`${apiUrl}/verifications/email`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })
      if (!response.ok) {
        setMessage(await readApiMessage(response, "인증 코드를 다시 보내지 못했습니다."))
        return
      }
      const body = (await response.json()) as { expiresAt: string }
      sessionStorage.setItem(PENDING_EXPIRES_KEY, body.expiresAt)
      setExpiresAt(body.expiresAt)
      setMessage("인증 코드를 다시 보냈습니다.")
    } catch {
      setMessage("인증 코드를 다시 보내지 못했습니다.")
    } finally {
      setPending(false)
    }
  }

  if (!email) {
    return <p className="text-sm text-muted-foreground">확인 중</p>
  }

  return (
    <form
      className="flex w-full max-w-[32rem] flex-col gap-md"
      onSubmit={handleConfirm}
    >
      <p className="text-sm text-muted-foreground">
        {maskEmail(email)}로 보낸 6자리 코드를 입력해 주세요.
      </p>
      <label className="flex flex-col gap-sm text-sm text-foreground">
        인증 코드
        <Input
          inputMode="numeric"
          autoComplete="one-time-code"
          required
          maxLength={WORK_EMAIL_CODE_LENGTH}
          value={code}
          onChange={(event) =>
            setCode(event.currentTarget.value.replace(/\D/g, "").slice(0, 6))
          }
        />
      </label>
      <p className="text-sm text-foreground">
        남은 시간 {remainMs > 0 ? formatRemain(remainMs) : "만료"}
      </p>
      {message ? (
        <p role="alert" className="text-sm text-foreground">
          {message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending || remainMs <= 0}>
        {pending ? "확인 중" : "확인"}
      </Button>
      <Button
        type="button"
        variant="outline"
        disabled={pending}
        onClick={() => void handleResend()}
      >
        다시 받기
      </Button>
    </form>
  )
}
