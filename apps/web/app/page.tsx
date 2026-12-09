import Link from "next/link"
import { BRAND_NAME, BRAND_TAGLINE } from "@workspace/shared"
import { Button } from "@workspace/ui/components/button"
import { Logo } from "@workspace/ui/components/logo"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col items-start gap-md p-xl">
      <Logo className="size-16" />
      <div className="flex w-full max-w-[32rem] flex-col gap-sm">
        <p className="text-sm text-primary">{BRAND_NAME}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {BRAND_NAME}
        </h1>
        <p className="text-base text-muted-foreground">{BRAND_TAGLINE}</p>
      </div>
      <Button asChild className="hover:bg-primary-hover">
        <Link href="/signup">시작하기</Link>
      </Button>
    </div>
  )
}
