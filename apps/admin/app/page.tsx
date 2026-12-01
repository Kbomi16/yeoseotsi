import { BRAND_NAME } from "@workspace/shared"
import { Button } from "@workspace/ui/components/button"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col items-start gap-md p-xl">
      <div
        aria-label="여섯시 로고 자리"
        className="flex size-16 items-center justify-center rounded-xl border border-dashed border-primary bg-primary-light text-2xl font-semibold text-primary"
      >
        6
      </div>
      <div className="flex max-w-md flex-col gap-sm">
        <p className="text-sm text-primary">{BRAND_NAME}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          {BRAND_NAME} 관리자
        </h1>
        <p className="text-base text-muted-foreground">
          관리자 앱 기본 화면입니다.
        </p>
      </div>
      <Button className="hover:bg-primary-hover">대시보드</Button>
    </div>
  )
}
