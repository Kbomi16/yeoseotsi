"use client"

import { useState } from "react"
import { signInWithEmailAndPassword, signOut } from "firebase/auth"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { getFirebaseAuth } from "@/lib/firebase"

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"

export default function AdminLoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState("")

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setMessage("")

    const auth = getFirebaseAuth()
    if (!auth) {
      setMessage("Firebase 공개 설정이 없습니다.")
      return
    }

    setPending(true)
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password)
      const accessToken = await credential.user.getIdToken()
      const response = await fetch(`${apiUrl}/me`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      if (!response.ok) {
        await signOut(auth)
        setMessage("로그인 토큰을 확인하지 못했습니다.")
        return
      }
      setMessage("로그인했습니다.")
    } catch {
      setMessage("이메일 또는 비밀번호를 확인해 주세요.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form
      className="flex w-full max-w-[32rem] flex-col gap-md"
      onSubmit={handleSubmit}
    >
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
          autoComplete="current-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.currentTarget.value)}
        />
      </label>
      {message ? (
        <p role="alert" className="text-sm text-foreground">
          {message}
        </p>
      ) : null}
      <Button type="submit" disabled={pending}>
        {pending ? "확인 중" : "로그인"}
      </Button>
    </form>
  )
}
