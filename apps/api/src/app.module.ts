import { Module } from "@nestjs/common"
import { ConfigModule } from "@nestjs/config"
import { HealthController } from "./health.controller"
import { SupabaseModule } from "./supabase/supabase.module"

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [".env.local", ".env"],
    }),
    SupabaseModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
