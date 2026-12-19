import { BRAND_NAME, BRAND_TAGLINE } from "@workspace/shared"
import { Logo } from "@workspace/ui/components/logo"
import SignupForm from "./_components/SignupForm"

export default function SignupPage() {
  return (
    <main className="flex min-h-svh flex-col items-start gap-md p-xl">
      <Logo className="size-16" />
      <div className="flex w-full max-w-[32rem] flex-col gap-sm">
        <p className="text-sm text-primary">{BRAND_NAME}</p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          가입
        </h1>
        <p className="text-base text-muted-foreground">{BRAND_TAGLINE}</p>
      </div>
      <SignupForm />
    </main>
  )
}
