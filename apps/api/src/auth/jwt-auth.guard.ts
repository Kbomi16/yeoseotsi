import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { FirebaseAuthService } from "../firebase/firebase-auth.service"
import type { AuthUser } from "./auth-user"
import { IS_PUBLIC_KEY } from "./public.decorator"

type AuthedRequest = {
  headers: { authorization?: string }
  user?: AuthUser
}

const readBearerToken = (authorization?: string) => {
  if (!authorization?.startsWith("Bearer ")) {
    throw new UnauthorizedException("로그인 토큰이 없습니다.")
  }

  const token = authorization.slice("Bearer ".length).trim()
  if (!token) {
    throw new UnauthorizedException("로그인 토큰이 없습니다.")
  }

  return token
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly firebaseAuth: FirebaseAuthService,
  ) {}

  canActivate = async (context: ExecutionContext) => {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ])
    if (isPublic) return true

    const request = context.switchToHttp().getRequest<AuthedRequest>()
    request.user = await this.firebaseAuth.verifyIdToken(
      readBearerToken(request.headers.authorization),
    )
    return true
  }
}
