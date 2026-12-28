import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { APP_GUARD } from "@nestjs/core"
import { JwtAuthGuard } from "./auth/jwt-auth.guard"
import { DevStoreModule } from "./dev/dev-store.module"
import { HealthController } from "./health.controller"
import { MeModule } from "./me/me.module"
import { SupabaseModule } from "./supabase/supabase.module"
import { VerificationsModule } from "./verifications/verifications.module"

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    SupabaseModule,
    DevStoreModule,
    MeModule,
    VerificationsModule,
  ],
  controllers: [HealthController],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
