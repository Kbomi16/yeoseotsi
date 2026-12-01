import { Controller, Get } from "@nestjs/common"
import { BRAND_NAME_EN } from "@workspace/shared"

@Controller("health")
export class HealthController {
  @Get()
  check() {
    return { status: "ok", service: BRAND_NAME_EN }
  }
}
