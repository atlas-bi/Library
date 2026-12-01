"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect } from "react"
import {
  type BrowserErrorPayload,
  buildBeaconPayload,
  buildTraceBody,
  createTrackerId,
  readOrCreateId,
  shouldIgnoreBrowserError,
} from "@/lib/analytics/page-beacon"

const heartbeatMs = 30_000

function readLoadTime(): number {
  const navigation = performance.getEntriesByType("navigation")[0]
  if (navigation && "domContentLoadedEventEnd" in navigation) {
    return Math.max(0, Math.round(navigation.domContentLoadedEventEnd))
  }
  return 0
}

function postJson(url: string, body: unknown) {
  const payload = JSON.stringify(body)
  if (navigator.sendBeacon) {
    const sent = navigator.sendBeacon(url, new Blob([payload], { type: "application/json" }))
    if (sent) return
  }
  void fetch(url, {
    method: "POST",
    credentials: "include",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: payload,
  })
}

function postBeacon(pageStartedAt: number) {
  const sessionId = readOrCreateId(sessionStorage, "_sid", createTrackerId, false)
  const pageId = readOrCreateId(sessionStorage, "_pid", createTrackerId, false)
  postJson(
    "/api/analytics/beacon",
    buildBeaconPayload({
      location: window.location,
      navigator,
      referrer: document.referrer,
      viewport: {
        height: document.documentElement.clientHeight,
        width: document.documentElement.clientWidth,
      },
      loadTime: readLoadTime(),
      zoom: window.devicePixelRatio || 1,
      sessionId,
      pageId,
      pageStartedAt,
    }),
  )
}

function postError(message: Record<string, unknown>, payload: BrowserErrorPayload) {
  if (shouldIgnoreBrowserError(payload)) return
  postJson("/api/analytics/traces", buildTraceBody(message))
}

export function PageTracker() {
  const pathname = usePathname()
  const search = useSearchParams().toString()

  useEffect(() => {
    readOrCreateId(sessionStorage, "_pid", createTrackerId, true)
    const pageStartedAt = Date.now()
    postBeacon(pageStartedAt)
    const timer = window.setInterval(() => postBeacon(pageStartedAt), heartbeatMs)
    return () => window.clearInterval(timer)
  }, [pathname, search])

  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      const error = event.error instanceof Error ? event.error : null
      postError(
        {
          msg: "Uncaught Exception",
          errorMsg: event.message,
          url: event.filename,
          "line number": event.lineno,
          column: event.colno,
          trace: error?.stack ?? "",
        },
        {
          errorMsg: event.message,
          url: event.filename,
          trace: error?.stack ?? "",
        },
      )
    }
    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason
      const errorMsg =
        reason instanceof Error ? reason.message : reason == null ? "" : String(reason)
      postError(
        {
          msg: "unhandledrejection",
          errorMsg,
          trace: reason instanceof Error ? (reason.stack ?? "") : "",
        },
        {
          errorMsg,
          trace: reason instanceof Error ? (reason.stack ?? "") : "",
        },
      )
    }

    window.addEventListener("error", onError)
    window.addEventListener("unhandledrejection", onRejection)
    return () => {
      window.removeEventListener("error", onError)
      window.removeEventListener("unhandledrejection", onRejection)
    }
  }, [])

  return null
}
