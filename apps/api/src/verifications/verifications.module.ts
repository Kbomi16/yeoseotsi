import { Module } from "@nestjs/common"
import { DevStoreModule } from "../dev/dev-store.module"
import { MailService } from "../mail/mail.service"
import { SupabaseModule } from "../supabase/supabase.module"
import { VerificationsController } from "./verifications.controller"
import { WorkEmailService } from "./work-email.service"

@Module({
  imports: [SupabaseModule, DevStoreModule],
  controllers: [VerificationsController],
  providers: [WorkEmailService, MailService],
  exports: [WorkEmailService],
})
export class VerificationsModule {}
