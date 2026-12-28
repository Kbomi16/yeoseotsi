import { Body, Controller, Get, Post } from "@nestjs/common"
import type { AuthUser } from "../auth/auth-user"
import { CurrentUser } from "../auth/current-user.decorator"
import { WorkEmailService } from "../verifications/work-email.service"
import { AdultConsentService } from "./adult-consent.service"

@Controller("me")
export class MeController {
  constructor(
    private readonly adultConsent: AdultConsentService,
    private readonly workEmail: WorkEmailService,
  ) {}

  @Get()
  async getMe(@CurrentUser() user: AuthUser) {
    const adultConsentAt = await this.adultConsent.findConsentAt(user.id)
    const work = await this.workEmail.findVerification(user.id)
    return {
      id: user.id,
      email: user.email,
      adultConsentAt,
      workVerified: work.workVerified,
      companyDomain: work.companyDomain,
      workVerifiedAt: work.workVerifiedAt,
    }
  }

  @Post("adult-consent")
  recordAdultConsent(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.adultConsent.record(user.id, body)
  }
}
