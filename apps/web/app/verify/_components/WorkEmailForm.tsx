"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { isPersonalEmailDomain, normalizeEmail, readEmailDomain } from "@workspace/shared"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  apiUrl,
  readAccessToken,
  readApiMessage,
  supabase,
} from "@/lib/supabase-browser"

const PENDING_EMAIL_KEY = "yeoseotsi.workEmail"
const PENDING_EXPIRES_KEY = "yeoseotsi.workEmailExpiresAt"

export default function WorkEmailForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const prepare = async () => {
      if (!supabase) {
        setMessage("Supabase 공개 설정이 없습니다.")
        setReady(true)
        return
      }

      const token = await readAccessToken()
      if (!token) {
        router.replace("/signup")
        return
      }

      const response = await fetch(`${apiUrl}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const me = (await response.json()) as {
          adultConsentAt?: string | null
          workVerified?: boolean
        }
        if (!me.adultConsentAt) {
          router.replace("/signup")
          return
        }
        if (me.workVerified) {
          router.replace("/verify/done")
          return
        }
      }
      setReady(true)
    }

    void prepare()
  }, [router])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")

    const normalized = normalizeEmail(email)
    const domain = normalized ? readEmailDomain(normalized) : null
    if (!normalized || !domain) {
      setMessage("회사 이메일을 확인해 주세요.")
      return
    }
    if (isPersonalEmailDomain(domain)) {
      setMessage("개인 메일로는 재직을 확인할 수 없어요.")
      return
    }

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
        body: JSON.stringify({ email: normalized }),
      })
      if (!response.ok) {
        setMessage(await readApiMessage(response, "인증 코드를 보내지 못했습니다."))
        return
      }

      const body = (await response.json()) as { expiresAt: string }
      sessionStorage.setItem(PENDING_EMAIL_KEY, normalized)
      sessionStorage.setItem(PENDING_EXPIRES_KEY, body.expiresAt)
      router.push("/verify/code")
    } catch {
      setMessage("인증 코드를 보내지 못했습니다.")
    } finally {
      setPending(false)
    }
  }

  if (!ready) {
    return <p className="text-sm text-muted-foreground">확인 중</p>
  }

  return (
    <form
      className="flex w-full max-w-[32rem] flex-col gap-md"
      onSubmit={handleSubmit}
    >
      <label className="flex flex-col gap-sm text-sm text-foreground">
        회사 이메일
        <Input
          type="email"
          autoComplete="email"
          required
          placeholder="name@company.com"
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
        />
      </label>
      <p className="text-sm text-muted-foreground">회사명은 상대에게 보이지 않아요.</p>
      {message ? (
        <p role="alert" className="text-sm text-foreground">
          {message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "발송 중" : "인증 코드 받기"}
      </Button>
    </form>
  )
}
