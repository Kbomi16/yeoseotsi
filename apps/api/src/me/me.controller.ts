import { Controller, Get } from "@nestjs/common"
import type { AuthUser } from "../auth/auth-user"
import { CurrentUser } from "../auth/current-user.decorator"

@Controller("me")
export class MeController {
  @Get()
  getMe(@CurrentUser() user: AuthUser) {
    return { id: user.id, email: user.email }
  }
}
