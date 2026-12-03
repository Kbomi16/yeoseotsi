import { Module } from "@nestjs/common"
import { SupabaseJwtService } from "./supabase-jwt.service"
import { SupabaseService } from "./supabase.service"

@Module({
  providers: [SupabaseService, SupabaseJwtService],
  exports: [SupabaseService, SupabaseJwtService],
})
export class SupabaseModule {}
