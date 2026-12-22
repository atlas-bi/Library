import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const cookieGetMock = vi.fn()

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: cookieGetMock,
  }),
}))

vi.mock("@/lib/api-base", () => ({
  getServerApiBase: () => "http://library-api.test",
}))

import { GET } from "./route"

describe("auth admin-mode GET", () => {
  const originalOrigin = process.env.AUTH_RETURN_URL_ORIGIN

  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn())
    process.env.AUTH_RETURN_URL_ORIGIN = "http://localhost:3001"
    cookieGetMock.mockReturnValue({ value: "session-token" })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalOrigin === undefined) delete process.env.AUTH_RETURN_URL_ORIGIN
    else process.env.AUTH_RETURN_URL_ORIGIN = originalOrigin
  })

  it("toggles admin mode and redirects back to the return path", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 204 }))

    const response = await GET(
      new NextRequest("http://localhost:3001/auth/admin-mode?returnTo=/settings"),
    )

    expect(fetch).toHaveBeenCalledWith(
      "http://library-api.test/api/users/me/admin-mode/toggle",
      expect.objectContaining({ method: "POST" }),
    )
    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toContain("http://localhost:3001/settings")
    expect(response.headers.get("location")).toContain("_admin=")
  })

  it("redirects without calling the API when the session cookie is missing", async () => {
    cookieGetMock.mockReturnValue(undefined)

    const response = await GET(new NextRequest("http://localhost:3001/auth/admin-mode"))

    expect(fetch).not.toHaveBeenCalled()
    expect(response.status).toBe(307)
  })
})
