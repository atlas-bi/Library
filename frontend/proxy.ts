import { type NextRequest, NextResponse } from "next/server"
import { safeReturnPath } from "@/app/auth/return-path"
import { tokenCookieName } from "@/app/auth/session-cookie"
import { getTokenSessionStatus } from "@/lib/auth/session-status"

function shouldSkipSessionCheck(pathname: string): boolean {
  return (
    pathname.startsWith("/auth") || pathname.startsWith("/api") || pathname.startsWith("/_next")
  )
}

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (shouldSkipSessionCheck(pathname)) {
    return NextResponse.next()
  }

  const token = request.cookies.get(tokenCookieName)?.value
  const status = await getTokenSessionStatus(token)
  if (status !== "invalid") {
    return NextResponse.next()
  }

  const returnTo = safeReturnPath(`${pathname}${search}`)
  const expiredUrl = request.nextUrl.clone()
  expiredUrl.pathname = "/auth/expired"
  expiredUrl.search = `returnTo=${encodeURIComponent(returnTo)}`
  return NextResponse.redirect(expiredUrl)
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
}
