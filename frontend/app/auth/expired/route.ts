import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"
import { getTokenSessionStatus } from "@/lib/auth/session-status"
import { getAuthRedirectOrigin } from "../redirect-origin"
import { loginPath, safeReturnPath } from "../return-path"
import { clearAuthCookie, tokenCookieName } from "../session-cookie"

export async function GET(request: NextRequest) {
  const redirectOrigin = getAuthRedirectOrigin(request.url)
  const returnTo = safeReturnPath(request.nextUrl.searchParams.get("returnTo"))
  const token = (await cookies()).get(tokenCookieName)?.value
  const status = await getTokenSessionStatus(token)

  if (status === "valid" || status === "unavailable") {
    return NextResponse.redirect(new URL(returnTo, redirectOrigin))
  }

  const response = NextResponse.redirect(new URL(loginPath(returnTo), redirectOrigin))
  if (token) {
    clearAuthCookie(response, redirectOrigin)
  }
  return response
}
