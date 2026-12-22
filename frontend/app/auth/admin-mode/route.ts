import { cookies } from "next/headers"
import { type NextRequest, NextResponse } from "next/server"
import { getServerApiBase } from "@/lib/api-base"
import { getAuthRedirectOrigin } from "../redirect-origin"
import { safeReturnPath } from "../return-path"

function methodNotAllowed() {
  return new NextResponse("Method Not Allowed", {
    status: 405,
    headers: { Allow: "POST" },
  })
}

async function readReturnTo(request: NextRequest): Promise<string> {
  const contentType = request.headers.get("content-type") ?? ""
  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    try {
      const form = await request.formData()
      const value = form.get("returnTo")
      if (typeof value === "string") return safeReturnPath(value)
    } catch {
      // Fall through to the query string when the body cannot be parsed.
    }
  }

  return safeReturnPath(request.nextUrl.searchParams.get("returnTo"))
}

export function GET() {
  return methodNotAllowed()
}

export async function POST(request: NextRequest) {
  const token = (await cookies()).get("atlas_token")?.value
  const returnTo = await readReturnTo(request)
  const redirectOrigin = getAuthRedirectOrigin(request.url)
  const redirectUrl = new URL(returnTo, redirectOrigin)
  redirectUrl.searchParams.set("_admin", String(Date.now()))

  if (!token) {
    return NextResponse.redirect(redirectUrl)
  }

  const apiBase = getServerApiBase()
  if (!apiBase) {
    return NextResponse.redirect(redirectUrl)
  }

  try {
    const result = await fetch(`${apiBase}/api/users/me/admin-mode/toggle`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    })
    if (!result.ok) {
      redirectUrl.searchParams.set("adminToggle", "failed")
    }
  } catch {
    redirectUrl.searchParams.set("adminToggle", "failed")
    return NextResponse.redirect(redirectUrl)
  }

  return NextResponse.redirect(redirectUrl)
}
