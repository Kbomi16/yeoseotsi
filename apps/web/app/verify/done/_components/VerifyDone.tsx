"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { apiUrl, readAccessToken } from "@/lib/supabase-browser"

export default function VerifyDone() {
  const router = useRouter()
  const [domain, setDomain] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const load = async () => {
      const token = await readAccessToken()
      if (!token) {
        router.replace("/signup")
        return
      }
      const response = await fetch(`${apiUrl}/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) {
        router.replace("/verify")
        return
      }
      const me = (await response.json()) as {
        workVerified?: boolean
        companyDomain?: string | null
      }
      if (!me.workVerified) {
        router.replace("/verify")
        return
      }
      setDomain(me.companyDomain ?? null)
      setReady(true)
    }
    void load()
  }, [router])

  if (!ready) {
    return <p className="text-sm text-muted-foreground">확인 중</p>
  }

  return (
    <div className="flex w-full max-w-[32rem] flex-col gap-md">
      <p className="text-base text-foreground">
        회사 이메일 재직 인증을 마쳤습니다.
        {domain ? ` 확인된 회사 도메인은 ${domain}입니다.` : ""}
      </p>
      <p className="text-sm text-muted-foreground">
        질문 답변과 퇴근 후 루틴 등록은 다음 단계에서 이어집니다.
      </p>
      <Button type="button" onClick={() => router.push("/")}>
        홈으로
      </Button>
    </div>
  )
}
