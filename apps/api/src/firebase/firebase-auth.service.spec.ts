import { UnauthorizedException } from "@nestjs/common"
import { FirebaseAuthService } from "./firebase-auth.service"
import type { FirebaseAdminService } from "./firebase-admin.service"

jest.mock("./firebase-admin.service", () => ({
  FirebaseAdminService: class FirebaseAdminService {},
}))

describe("FirebaseAuthService", () => {
  const verifyIdToken = jest.fn()
  const firebase = {
    auth: { verifyIdToken },
  } as unknown as FirebaseAdminService
  const service = new FirebaseAuthService(firebase)

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("유효한 토큰이면 사용자 id와 email을 돌려준다", async () => {
    verifyIdToken.mockResolvedValue({
      uid: "user-1",
      email: "user@example.com",
      firebase: { sign_in_provider: "password" },
    })

    await expect(service.verifyIdToken("valid")).resolves.toEqual({
      id: "user-1",
      email: "user@example.com",
    })
  })

  it("검증에 실패하면 401이다", async () => {
    verifyIdToken.mockRejectedValue(new Error("invalid"))

    await expect(service.verifyIdToken("bad")).rejects.toBeInstanceOf(
      UnauthorizedException,
    )
  })

  it("익명 로그인은 거절한다", async () => {
    verifyIdToken.mockResolvedValue({
      uid: "anon-1",
      firebase: { sign_in_provider: "anonymous" },
    })

    await expect(service.verifyIdToken("anon")).rejects.toMatchObject({
      message: "로그인 토큰이 유효하지 않습니다.",
    })
  })
})
