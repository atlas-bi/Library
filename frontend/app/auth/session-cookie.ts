import type { NextResponse } from "next/server"

export const tokenCookieName = "atlas_token"
export const tokenMaxAgeSeconds = 8 * 60 * 60

function cookieSecure(redirectOrigin: string): boolean {
  return redirectOrigin.startsWith("https://")
}

export function setAuthCookie(response: NextResponse, token: string, redirectOrigin: string): void {
  response.cookies.set({
    name: tokenCookieName,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(redirectOrigin),
    path: "/",
    maxAge: tokenMaxAgeSeconds,
  })
}

export function clearAuthCookie(response: NextResponse, redirectOrigin: string): void {
  response.cookies.set({
    name: tokenCookieName,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: cookieSecure(redirectOrigin),
    path: "/",
    expires: new Date(0),
  })
}
