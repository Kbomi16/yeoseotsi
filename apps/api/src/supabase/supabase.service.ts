import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

@Injectable()
export class SupabaseService {
  readonly client: SupabaseClient | null

  constructor(config: ConfigService) {
    const url = config.get<string>("SUPABASE_URL")?.trim()
    const secretKey = config.get<string>("SUPABASE_SECRET_KEY")?.trim()
    if (!url) {
      throw new Error("SUPABASE_URL이 없습니다.")
    }

    this.client = secretKey
      ? createClient(url, secretKey, {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        })
      : null
  }
}
