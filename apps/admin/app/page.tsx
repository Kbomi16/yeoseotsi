import Link from "next/link"
import { BRAND_NAME } from "@workspace/shared"
import { Button } from "@workspace/ui/components/button"
import { Logo } from "@workspace/ui/components/logo"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col items-start gap-md p-xl">
      <Logo className="size-16" />
      <div className="flex max-w-md flex-col gap-sm">
        <p className="text-sm text-primary">{BRAND_NAME}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {BRAND_NAME} 관리자
        </h1>
        <p className="text-base text-muted-foreground">
          관리자 앱 기본 화면입니다.
        </p>
      </div>
      <Button asChild className="hover:bg-primary-hover">
        <Link href="/login">로그인</Link>
      </Button>
    </div>
  )
}
