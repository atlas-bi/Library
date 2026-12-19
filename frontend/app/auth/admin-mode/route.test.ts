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

import { GET, POST } from "./route"

function adminModePost(returnTo?: string) {
  const body = new URLSearchParams()
  if (returnTo !== undefined) body.set("returnTo", returnTo)
  return new NextRequest("http://localhost:3001/auth/admin-mode", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  })
}

describe("auth admin-mode", () => {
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

  it("rejects GET so admin mode cannot be toggled by navigation or prefetch", () => {
    const response = GET()
    expect(response.status).toBe(405)
    expect(response.headers.get("Allow")).toBe("POST")
    expect(fetch).not.toHaveBeenCalled()
  })

  it("toggles admin mode and redirects back to the safe return path", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 204 }))

    const response = await POST(adminModePost("/settings"))

    expect(fetch).toHaveBeenCalledWith(
      "http://library-api.test/api/users/me/admin-mode/toggle",
      expect.objectContaining({ method: "POST" }),
    )
    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toContain("http://localhost:3001/settings")
    expect(response.headers.get("location")).toContain("_admin=")
  })

  it("falls back to home when returnTo is malformed or off-site", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 204 }))

    const malformed = await POST(adminModePost("http://["))
    const offsite = await POST(adminModePost("https://evil.test"))

    expect(malformed.status).toBe(307)
    expect(malformed.headers.get("location")).toContain("http://localhost:3001/")
    expect(offsite.headers.get("location")).toContain("http://localhost:3001/")
  })

  it("redirects without calling the API when the session cookie is missing", async () => {
    cookieGetMock.mockReturnValue(undefined)

    const response = await POST(adminModePost("/"))

    expect(fetch).not.toHaveBeenCalled()
    expect(response.status).toBe(307)
  })
})
