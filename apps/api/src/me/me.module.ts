import { Module } from "@nestjs/common"
import { FirebaseModule } from "../firebase/firebase.module"
import { AdultConsentService } from "./adult-consent.service"
import { MeController } from "./me.controller"

@Module({
  imports: [FirebaseModule],
  controllers: [MeController],
  providers: [AdultConsentService],
})
export class MeModule {}
