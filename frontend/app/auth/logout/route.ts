import { type NextRequest, NextResponse } from "next/server"
import { getPublicApiBase } from "@/lib/api-base"
import { getAuthRedirectOrigin } from "../redirect-origin"
import { clearAuthCookie } from "../session-cookie"

function methodNotAllowed() {
  return new NextResponse("Method Not Allowed", {
    status: 405,
    headers: { Allow: "POST" },
  })
}

export function GET() {
  return methodNotAllowed()
}

export function POST(request: NextRequest) {
  const redirectOrigin = getAuthRedirectOrigin(request.url)
  const apiBase = getPublicApiBase(request.nextUrl.origin)
  const destination = apiBase
    ? `${apiBase}/api/auth/logout?returnUrl=${encodeURIComponent(`${redirectOrigin}/`)}`
    : new URL("/", redirectOrigin)
  const response = NextResponse.redirect(destination)
  clearAuthCookie(response, redirectOrigin)
  return response
}
