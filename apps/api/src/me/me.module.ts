import { Module } from "@nestjs/common"
import { DevStoreModule } from "../dev/dev-store.module"
import { SupabaseModule } from "../supabase/supabase.module"
import { VerificationsModule } from "../verifications/verifications.module"
import { AdultConsentService } from "./adult-consent.service"
import { MeController } from "./me.controller"

@Module({
  imports: [SupabaseModule, DevStoreModule, VerificationsModule],
  controllers: [MeController],
  providers: [AdultConsentService],
})
export class MeModule {}
