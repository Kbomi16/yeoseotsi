import { Controller, Get } from "@nestjs/common"
import { BRAND_NAME_EN } from "@workspace/shared"
import { Public } from "./auth/public.decorator"

@Controller("health")
export class HealthController {
  @Public()
  @Get()
  check() {
    return { status: "ok", service: BRAND_NAME_EN }
  }
}
