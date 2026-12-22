import { NextRequest } from "next/server"
import { describe, expect, it, vi } from "vitest"

const { redirectMock } = vi.hoisted(() => ({
  redirectMock: vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`)
  }),
}))

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

vi.mock("@/lib/api-base", () => ({
  getPublicApiBase: () => "http://library-api.test",
}))

import { GET } from "./route"

describe("auth login GET", () => {
  it("redirects to the backend login with a callback return URL", () => {
    const request = new NextRequest("http://localhost:3001/auth/login?returnTo=/collections")

    expect(() => GET(request)).toThrow(/NEXT_REDIRECT:/)
    const destination = String(redirectMock.mock.calls[0]?.[0])
    expect(destination).toContain("http://library-api.test/api/auth/login?returnUrl=")
    expect(decodeURIComponent(destination)).toContain("/auth/callback")
  })
})
