export type BeaconPayload = {
  language: string
  userAgent: string
  host: string
  hostname: string
  href: string
  protocol: string
  search: string
  pathname: string
  screenHeight: string
  screenWidth: string
  origin: string
  referrer: string
  loadTime: string
  zoom: number
  sessionId: string
  pageId: string
  pageTime: number
}

export type BrowserErrorPayload = {
  errorMsg?: string
  url?: string
  trace?: string
}

export function readOrCreateId(
  storage: Pick<Storage, "getItem" | "setItem">,
  key: string,
  createId: () => string,
  reset: boolean,
): string {
  if (!reset) {
    const existing = storage.getItem(key)
    if (existing) return existing
  }
  const next = createId()
  storage.setItem(key, next)
  return next
}

export function createTrackerId(now = new Date()): string {
  return btoa(now.toString())
}

export function shouldIgnoreBrowserError(payload: BrowserErrorPayload): boolean {
  const message = payload.errorMsg ?? ""
  const url = payload.url ?? ""
  const trace = payload.trace ?? ""
  const isExtension = (value: string) =>
    value.startsWith("chrome-extension://") ||
    value.startsWith("moz-extension://") ||
    value.startsWith("safari-extension://") ||
    value.startsWith("edge-extension://")

  if (isExtension(url) || isExtension(trace)) return true
  if (
    (message === "Script error." || message === "Script error") &&
    (url === "" || url === ":" || url === "<anonymous>" || url === "null")
  ) {
    return true
  }
  return false
}

export function buildTraceBody(message: Record<string, unknown>) {
  return {
    lg: [
      {
        l: 6000,
        m: JSON.stringify(message),
        n: "onerrorLogger",
      },
    ],
  }
}

export function buildBeaconPayload(input: {
  location: Pick<
    Location,
    "host" | "hostname" | "href" | "protocol" | "search" | "pathname" | "origin"
  >
  navigator: Pick<Navigator, "language" | "userAgent">
  referrer: string
  viewport: { height: number; width: number }
  loadTime: number
  zoom: number
  sessionId: string
  pageId: string
  pageStartedAt: number
  now?: number
}): BeaconPayload {
  return {
    language: input.navigator.language,
    userAgent: input.navigator.userAgent,
    host: input.location.host,
    hostname: input.location.hostname,
    href: input.location.href,
    protocol: input.location.protocol,
    search: input.location.search,
    pathname: input.location.pathname,
    screenHeight: String(input.viewport.height),
    screenWidth: String(input.viewport.width),
    origin: input.location.origin,
    referrer: input.referrer,
    loadTime: String(input.loadTime),
    zoom: input.zoom,
    sessionId: input.sessionId,
    pageId: input.pageId,
    pageTime: Math.max(0, (input.now ?? Date.now()) - input.pageStartedAt),
  }
}
