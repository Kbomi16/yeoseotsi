import { Injectable, UnauthorizedException } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose"
import type { AuthUser } from "../auth/auth-user"

type AccessClaims = JWTPayload & {
  role?: unknown
  email?: unknown
  is_anonymous?: unknown
}

const invalidToken = () =>
  new UnauthorizedException("로그인 토큰이 유효하지 않습니다.")

@Injectable()
export class SupabaseJwtService {
  private readonly issuer: string
  private readonly jwks: ReturnType<typeof createRemoteJWKSet>

  constructor(config: ConfigService) {
    const supabaseUrl = config.get<string>("SUPABASE_URL")?.trim().replace(/\/$/, "")
    if (!supabaseUrl) {
      throw new Error("SUPABASE_URL이 없습니다.")
    }

    this.issuer = `${supabaseUrl}/auth/v1`
    this.jwks = createRemoteJWKSet(new URL(`${this.issuer}/.well-known/jwks.json`))
  }

  verifyAccessToken = async (token: string): Promise<AuthUser> => {
    const payload = await this.readClaims(token)
    if (payload.role !== "authenticated" || payload.is_anonymous === true) {
      throw invalidToken()
    }
    if (typeof payload.sub !== "string" || payload.sub.length === 0) {
      throw invalidToken()
    }

    return {
      id: payload.sub,
      email: typeof payload.email === "string" ? payload.email : null,
    }
  }

  private readClaims = async (token: string): Promise<AccessClaims> => {
    try {
      const { payload } = await jwtVerify(token, this.jwks, {
        issuer: this.issuer,
        audience: "authenticated",
      })
      return payload
    } catch {
      throw invalidToken()
    }
  }
}
