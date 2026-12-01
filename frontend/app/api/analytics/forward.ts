import { NextResponse } from "next/server"
import { getServerApiBase } from "@/lib/api-base"
import { getToken } from "@/lib/auth"

async function forwardAnalyticsPost(request: Request, path: string) {
  const token = await getToken()
  if (!token) {
    return NextResponse.json({ status: "unauthorized" }, { status: 401 })
  }

  const apiBase = getServerApiBase()
  if (!apiBase) {
    return NextResponse.json({ status: "unavailable" }, { status: 503 })
  }

  const response = await fetch(`${apiBase}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: await request.text(),
    cache: "no-store",
  })

  return new NextResponse(await response.text(), {
    status: response.status,
    headers: { "Content-Type": "application/json" },
  })
}

export function postAnalyticsBeacon(request: Request) {
  return forwardAnalyticsPost(request, "/api/analytics/beacon")
}

export function postAnalyticsTraces(request: Request) {
  return forwardAnalyticsPost(request, "/api/analytics/traces")
}
