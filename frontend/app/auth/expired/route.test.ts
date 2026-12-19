import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

const { cookieGetMock, getTokenSessionStatusMock } = vi.hoisted(() => ({
  cookieGetMock: vi.fn(),
  getTokenSessionStatusMock: vi.fn(),
}))

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: cookieGetMock,
  }),
}))

vi.mock("@/lib/auth/session-status", () => ({
  getTokenSessionStatus: getTokenSessionStatusMock,
}))

import { GET } from "./route"

describe("auth expired GET", () => {
  const originalOrigin = process.env.AUTH_RETURN_URL_ORIGIN

  beforeEach(() => {
    process.env.AUTH_RETURN_URL_ORIGIN = "http://localhost:3001"
  })

  afterEach(() => {
    if (originalOrigin === undefined) delete process.env.AUTH_RETURN_URL_ORIGIN
    else process.env.AUTH_RETURN_URL_ORIGIN = originalOrigin
  })

  it("clears an invalid cookie and sends the user back through login", async () => {
    cookieGetMock.mockReturnValue({ value: "expired.jwt" })
    getTokenSessionStatusMock.mockResolvedValue("invalid")

    const response = await GET(
      new NextRequest("http://localhost:3001/auth/expired?returnTo=%2Fcollections"),
    )

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe(
      "http://localhost:3001/auth/login?returnTo=%2Fcollections",
    )
    expect(response.cookies.get("atlas_token")?.value).toBe("")
  })

  it("keeps a valid session and returns to the requested page", async () => {
    cookieGetMock.mockReturnValue({ value: "session-token" })
    getTokenSessionStatusMock.mockResolvedValue("valid")

    const response = await GET(
      new NextRequest("http://localhost:3001/auth/expired?returnTo=%2Fcollections"),
    )

    expect(response.headers.get("location")).toBe("http://localhost:3001/collections")
    expect(response.cookies.get("atlas_token")).toBeUndefined()
  })
})
