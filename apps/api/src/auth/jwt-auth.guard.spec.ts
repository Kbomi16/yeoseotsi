import { UnauthorizedException } from "@nestjs/common"
import { Reflector } from "@nestjs/core"
import { JwtAuthGuard } from "./jwt-auth.guard"
import { IS_PUBLIC_KEY } from "./public.decorator"
import type { FirebaseAuthService } from "../firebase/firebase-auth.service"

jest.mock("../firebase/firebase-auth.service", () => ({
  FirebaseAuthService: class FirebaseAuthService {},
}))

const createContext = (authorization?: string) => {
  const request: { headers: { authorization?: string }; user?: unknown } = {
    headers: { authorization },
  }

  return {
    request,
    context: {
      getHandler: () => ({}),
      getClass: () => ({}),
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    },
  }
}

describe("JwtAuthGuard", () => {
  const reflector = {
    getAllAndOverride: jest.fn(),
  } as unknown as Reflector

  const firebaseAuth = {
    verifyIdToken: jest.fn(),
  } as unknown as FirebaseAuthService

  const guard = new JwtAuthGuard(reflector, firebaseAuth)

  beforeEach(() => {
    jest.clearAllMocks()
    ;(reflector.getAllAndOverride as jest.Mock).mockReturnValue(false)
  })

  it("공개 라우트는 토큰 없이 통과한다", async () => {
    ;(reflector.getAllAndOverride as jest.Mock).mockImplementation(
      (key: string) => key === IS_PUBLIC_KEY,
    )
    const { context } = createContext()

    await expect(guard.canActivate(context as never)).resolves.toBe(true)
    expect(firebaseAuth.verifyIdToken).not.toHaveBeenCalled()
  })

  it("토큰이 없으면 401이다", async () => {
    const { context } = createContext()

    await expect(guard.canActivate(context as never)).rejects.toBeInstanceOf(
      UnauthorizedException,
    )
    await expect(guard.canActivate(context as never)).rejects.toMatchObject({
      message: "로그인 토큰이 없습니다.",
    })
  })

  it("잘못된 토큰이면 401이다", async () => {
    ;(firebaseAuth.verifyIdToken as jest.Mock).mockRejectedValue(
      new UnauthorizedException("로그인 토큰이 유효하지 않습니다."),
    )
    const { context } = createContext("Bearer not-a-token")

    await expect(guard.canActivate(context as never)).rejects.toMatchObject({
      message: "로그인 토큰이 유효하지 않습니다.",
    })
  })

  it("올바른 토큰이면 사용자를 붙이고 통과한다", async () => {
    ;(firebaseAuth.verifyIdToken as jest.Mock).mockResolvedValue({
      id: "user-1",
      email: "user@example.com",
    })
    const { context, request } = createContext("Bearer valid-token")

    await expect(guard.canActivate(context as never)).resolves.toBe(true)
    expect(firebaseAuth.verifyIdToken).toHaveBeenCalledWith("valid-token")
    expect(request.user).toEqual({
      id: "user-1",
      email: "user@example.com",
    })
  })
})
