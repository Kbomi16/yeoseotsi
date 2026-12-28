import { Body, Controller, Post } from "@nestjs/common"
import type { AuthUser } from "../auth/auth-user"
import { CurrentUser } from "../auth/current-user.decorator"
import { WorkEmailService } from "./work-email.service"

@Controller("verifications")
export class VerificationsController {
  constructor(private readonly workEmail: WorkEmailService) {}

  @Post("email")
  sendEmailCode(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.workEmail.sendCode(user.id, body)
  }

  @Post("email/confirm")
  confirmEmailCode(@CurrentUser() user: AuthUser, @Body() body: unknown) {
    return this.workEmail.confirmCode(user.id, body)
  }
}
