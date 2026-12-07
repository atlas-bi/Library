import { describe, expect, it, vi } from "vitest"
import { GET } from "./route"

vi.mock("../redirect-origin", () => ({
  getAuthRedirectOrigin: () => "http://localhost:3001",
}))

describe("auth callback GET", () => {
  it("redirects to returnTo after setting the token cookie", () => {
    const response = GET(
      new Request(
        "http://localhost:3001/auth/callback?token=abc&returnTo=%2Fusers%23stars",
      ),
    )

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("http://localhost:3001/users#stars")
    const cookie = response.cookies.get("atlas_token")
    expect(cookie?.value).toBe("abc")
  })
})