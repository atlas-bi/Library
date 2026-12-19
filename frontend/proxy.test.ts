import { NextRequest } from "next/server"
import { afterEach, describe, expect, it, vi } from "vitest"

const { getTokenSessionStatusMock } = vi.hoisted(() => ({
  getTokenSessionStatusMock: vi.fn(),
}))

vi.mock("@/lib/auth/session-status", () => ({
  getTokenSessionStatus: getTokenSessionStatusMock,
}))

import { proxy } from "./proxy"

describe("auth proxy", () => {
  afterEach(() => {
    getTokenSessionStatusMock.mockReset()
  })

  it("redirects expired cookies to the session reset route", async () => {
    getTokenSessionStatusMock.mockResolvedValue("invalid")

    const response = await proxy(
      new NextRequest("http://localhost:3001/collections?page=2", {
        headers: { cookie: "atlas_token=expired.jwt" },
      }),
    )

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe(
      "http://localhost:3001/auth/expired?returnTo=%2Fcollections%3Fpage%3D2",
    )
  })

  it("leaves auth routes alone so login can complete", async () => {
    const response = await proxy(new NextRequest("http://localhost:3001/auth/login"))

    expect(getTokenSessionStatusMock).not.toHaveBeenCalled()
    expect(response.headers.get("location")).toBeNull()
  })
})
