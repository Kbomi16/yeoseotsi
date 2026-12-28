import { Module } from "@nestjs/common"
import { FirebaseAdminService } from "./firebase-admin.service"
import { FirebaseAuthService } from "./firebase-auth.service"

@Module({
  providers: [FirebaseAdminService, FirebaseAuthService],
  exports: [FirebaseAdminService, FirebaseAuthService],
})
export class FirebaseModule {}
