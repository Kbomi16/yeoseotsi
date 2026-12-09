import { Module } from "@nestjs/common"
import { SupabaseModule } from "../supabase/supabase.module"
import { AdultConsentService } from "./adult-consent.service"
import { MeController } from "./me.controller"

@Module({
  imports: [SupabaseModule],
  controllers: [MeController],
  providers: [AdultConsentService],
})
export class MeModule {}
