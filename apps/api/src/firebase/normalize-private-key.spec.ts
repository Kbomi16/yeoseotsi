import { normalizePrivateKey } from "./normalize-private-key"

describe("normalizePrivateKey", () => {
  it("환경변수의 \\n 문자열을 실제 줄바꿈으로 바꾼다", () => {
    expect(normalizePrivateKey("-----BEGIN-----\\nABC\\n-----END-----")).toBe(
      "-----BEGIN-----\nABC\n-----END-----",
    )
  })
})
