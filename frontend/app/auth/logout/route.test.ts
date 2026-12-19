import { NextRequest } from "next/server"
import { afterEach, describe, expect, it } from "vitest"
import { GET, POST } from "./route"

describe("auth logout", () => {
  const originalOrigin = process.env.AUTH_RETURN_URL_ORIGIN
  const originalApiUrl = process.env.NEXT_PUBLIC_API_URL

  afterEach(() => {
    if (originalOrigin === undefined) delete process.env.AUTH_RETURN_URL_ORIGIN
    else process.env.AUTH_RETURN_URL_ORIGIN = originalOrigin
    if (originalApiUrl === undefined) delete process.env.NEXT_PUBLIC_API_URL
    else process.env.NEXT_PUBLIC_API_URL = originalApiUrl
  })

  it("rejects GET so logout cannot be triggered by navigation or prefetch", () => {
    const response = GET()
    expect(response.status).toBe(405)
    expect(response.headers.get("Allow")).toBe("POST")
  })

  it("clears the session cookie and ends the backend session", async () => {
    process.env.AUTH_RETURN_URL_ORIGIN = "http://localhost:3001"
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:5000"

    const response = POST(new NextRequest("http://localhost:3001/auth/logout", { method: "POST" }))

    expect(response.status).toBe(307)
    expect(response.headers.get("location")).toBe(
      "http://localhost:5000/api/auth/logout?returnUrl=http%3A%2F%2Flocalhost%3A3001%2F",
    )
    expect(response.cookies.get("atlas_token")?.value).toBe("")
    expect(response.cookies.get("atlas_token")?.secure).toBe(false)
  })

  it("sets the secure cookie flag from the public https origin", () => {
    process.env.AUTH_RETURN_URL_ORIGIN = "https://library.atlas.bi"
    process.env.NEXT_PUBLIC_API_URL = "http://localhost:5000"

    const response = POST(new NextRequest("http://0.0.0.0:3000/auth/logout", { method: "POST" }))

    expect(response.cookies.get("atlas_token")?.secure).toBe(true)
    expect(response.headers.get("location")).toBe(
      "http://localhost:5000/api/auth/logout?returnUrl=https%3A%2F%2Flibrary.atlas.bi%2F",
    )
  })
})
