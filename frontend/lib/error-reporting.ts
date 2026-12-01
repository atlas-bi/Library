import { buildTraceBody, shouldIgnoreBrowserError } from "@/lib/analytics/page-beacon"

export type ErrorContext = Record<string, unknown>

export function reportError(error: unknown, context?: ErrorContext): void {
  if (context) {
    console.error(error, context)
  } else {
    console.error(error)
  }

  if (typeof window === "undefined") return

  const errorMsg = error instanceof Error ? error.message : String(error)
  const trace = error instanceof Error ? (error.stack ?? "") : ""
  if (shouldIgnoreBrowserError({ errorMsg, trace })) return

  const body = JSON.stringify(
    buildTraceBody({
      msg: "reported error",
      errorMsg,
      trace,
      ...context,
    }),
  )
  if (navigator.sendBeacon) {
    const sent = navigator.sendBeacon(
      "/api/analytics/traces",
      new Blob([body], { type: "application/json" }),
    )
    if (sent) return
  }
  void fetch("/api/analytics/traces", {
    method: "POST",
    credentials: "include",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body,
  })
}
