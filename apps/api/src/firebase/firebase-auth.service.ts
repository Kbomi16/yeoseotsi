import { Injectable, UnauthorizedException } from "@nestjs/common"
import type { AuthUser } from "../auth/auth-user"
import { FirebaseAdminService } from "./firebase-admin.service"

const invalidToken = () =>
  new UnauthorizedException("로그인 토큰이 유효하지 않습니다.")

@Injectable()
export class FirebaseAuthService {
  constructor(private readonly firebase: FirebaseAdminService) {}

  verifyIdToken = async (token: string): Promise<AuthUser> => {
    try {
      const decoded = await this.firebase.auth.verifyIdToken(token)
      if (!decoded.uid) {
        throw invalidToken()
      }
      if (decoded.firebase?.sign_in_provider === "anonymous") {
        throw invalidToken()
      }

      return {
        id: decoded.uid,
        email: typeof decoded.email === "string" ? decoded.email : null,
      }
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error
      }
      throw invalidToken()
    }
  }
}
