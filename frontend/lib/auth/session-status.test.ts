import { afterEach, describe, expect, it, vi } from "vitest"
import { getTokenSessionStatus } from "./session-status"

describe("getTokenSessionStatus", () => {
  const originalApiUrl = process.env.API_URL

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalApiUrl === undefined) delete process.env.API_URL
    else process.env.API_URL = originalApiUrl
  })

  it("treats a missing token as signed out", async () => {
    await expect(getTokenSessionStatus(null)).resolves.toBe("missing")
  })

  it("marks unauthorized tokens as invalid", async () => {
    process.env.API_URL = "http://library-api.test"
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 401 })),
    )

    await expect(getTokenSessionStatus("expired.jwt")).resolves.toBe("invalid")
  })

  it("marks a successful me response as valid", async () => {
    process.env.API_URL = "http://library-api.test"
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({ username: "admin" })),
    )

    await expect(getTokenSessionStatus("session-token")).resolves.toBe("valid")
  })
})
