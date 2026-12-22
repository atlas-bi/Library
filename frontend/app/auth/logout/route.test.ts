import { NextRequest } from "next/server"
import { afterEach, describe, expect, it } from "vitest"
import { GET } from "./route"

describe("auth logout GET", () => {
  const originalDemo = process.env.DEMO
  const originalOrigin = process.env.AUTH_RETURN_URL_ORIGIN

  afterEach(() => {
    if (originalDemo === undefined) delete process.env.DEMO
    else process.env.DEMO = originalDemo
    if (originalOrigin === undefined) delete process.env.AUTH_RETURN_URL_ORIGIN
    else process.env.AUTH_RETURN_URL_ORIGIN = originalOrigin
  })

  it("clears the session cookie and returns home in demo mode", async () => {
    process.env.DEMO = "true"
    process.env.AUTH_RETURN_URL_ORIGIN = "http://localhost:3001"

    const response = await GET(new NextRequest("http://localhost:3001/auth/logout"))

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe("http://localhost:3001/")
    expect(response.cookies.get("atlas_token")?.value).toBe("")
  })
})
