import { afterEach, describe, expect, it, vi } from "vitest"
import { GET } from "./route"

vi.mock("../redirect-origin", () => ({
  getAuthRedirectOrigin: () => "http://localhost:3001",
}))

describe("auth callback GET", () => {
  const originalApiUrl = process.env.API_URL

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalApiUrl === undefined) delete process.env.API_URL
    else process.env.API_URL = originalApiUrl
  })

  it("exchanges the login code and does not put the token in the redirect", async () => {
    process.env.API_URL = "http://library-api.test"
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ token: "session-token" })),
    )

    const response = await GET(
      new Request(
        "http://localhost:3001/auth/callback?code=one-time&returnTo=%2Fusers%23stars",
      ),
    )

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("http://localhost:3001/users#stars")
    expect(response.headers.get("location")).not.toContain("session-token")
    expect(response.cookies.get("atlas_token")?.value).toBe("session-token")
    expect(response.cookies.get("atlas_token")?.httpOnly).toBe(true)
  })

  it("ignores a token left in the query string", async () => {
    const response = await GET(
      new Request("http://localhost:3001/auth/callback?token=visible-jwt"),
    )

    expect(response.headers.get("location")).toBe("http://localhost:3001/auth/login")
    expect(response.cookies.get("atlas_token")).toBeUndefined()
  })
})
