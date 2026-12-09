"use client"

import { useState } from "react"
import { createClient } from "@supabase/supabase-js"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"

const ADULT_AGE = 19

const seoulToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())

const calculateInternationalAge = (birthDate: string) => {
  const [year, month, day] = seoulToday().split("-").map(Number) as [
    number,
    number,
    number,
  ]
  const [birthYear, birthMonth, birthDay] = birthDate.split("-").map(Number) as [
    number,
    number,
    number,
  ]
  let age = year - birthYear
  if (month < birthMonth || (month === birthMonth && day < birthDay)) {
    age -= 1
  }
  return age
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ""
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

type SessionMode = "signup" | "login"

const supabase =
  supabaseUrl && supabaseKey
    ? createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      })
    : null

export default function SignupForm() {
  const [mode, setMode] = useState<SessionMode>("signup")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [birthDate, setBirthDate] = useState("")
  const [agreed, setAgreed] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")

    if (!supabase) {
      setMessage("Supabase 공개 설정이 없습니다.")
      return
    }
    if (!agreed) {
      setMessage("만 19세 이상 동의가 필요합니다.")
      return
    }
    if (!birthDate || birthDate > seoulToday()) {
      setMessage("생년월일을 확인해 주세요.")
      return
    }
    if (calculateInternationalAge(birthDate) < ADULT_AGE) {
      setMessage("만 19세 이상만 가입할 수 있어요.")
      return
    }

    setPending(true)
    try {
      const authResult =
        mode === "signup"
          ? await supabase.auth.signUp({ email, password })
          : await supabase.auth.signInWithPassword({ email, password })

      if (authResult.error) {
        setMessage(authResult.error.message)
        return
      }

      const accessToken = authResult.data.session?.access_token
      if (!accessToken) {
        setMode("login")
        setMessage(
          "확인 메일을 연 뒤 로그인해 주세요. 생년월일과 동의는 로그인 뒤에 저장됩니다.",
        )
        return
      }

      const response = await fetch(`${apiUrl}/me/adult-consent`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ birthDate, agreed: true }),
      })
      const body = (await response.json()) as { message?: string }
      setMessage(
        response.ok
          ? "성인 확인을 저장했습니다."
          : body.message ?? "성인 확인을 저장하지 못했습니다.",
      )
    } catch {
      setMessage("성인 확인을 저장하지 못했습니다.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="flex w-full max-w-[32rem] flex-col gap-md"
      onSubmit={handleSubmit}
    >
      <div className="flex gap-sm">
        <Button
          type="button"
          variant={mode === "signup" ? "default" : "outline"}
          onClick={() => setMode("signup")}
        >
          가입
        </Button>
        <Button
          type="button"
          variant={mode === "login" ? "default" : "outline"}
          onClick={() => setMode("login")}
        >
          로그인
        </Button>
      </div>
      <label className="flex flex-col gap-sm text-sm text-foreground">
        이메일
        <Input
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.currentTarget.value)}
        />
      </label>
      <label className="flex flex-col gap-sm text-sm text-foreground">
        비밀번호
        <Input
          type="password"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
        />
      </label>
      <label className="flex flex-col gap-sm text-sm text-foreground">
        생년월일
        <Input
          type="date"
          required
          value={birthDate}
          onChange={(event) => setBirthDate(event.currentTarget.value)}
        />
      </label>
      <label className="flex items-center gap-sm text-sm text-foreground">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.currentTarget.checked)}
        />
        만 19세 이상입니다
      </label>
      {message ? (
        <p role="alert" className="text-sm text-foreground">
          {message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "확인 중" : mode === "signup" ? "가입하기" : "로그인하고 확인"}
      </Button>
    </form>
  )
}
