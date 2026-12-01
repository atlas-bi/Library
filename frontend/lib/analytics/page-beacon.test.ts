import { describe, expect, it } from "vitest"
import {
  buildBeaconPayload,
  buildTraceBody,
  readOrCreateId,
  shouldIgnoreBrowserError,
} from "./page-beacon"

describe("page beacon", () => {
  it("keeps a session id and resets the page id for a new page", () => {
    const values = new Map<string, string>()
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value)
      },
    }
    let count = 0
    const createId = () => `id-${++count}`

    expect(readOrCreateId(storage, "_sid", createId, false)).toBe("id-1")
    expect(readOrCreateId(storage, "_sid", createId, false)).toBe("id-1")
    expect(readOrCreateId(storage, "_pid", createId, true)).toBe("id-2")
    expect(readOrCreateId(storage, "_pid", createId, true)).toBe("id-3")
  })

  it("sends the tracker fields, including pathname, load time, and page time", () => {
    const payload = buildBeaconPayload({
      location: {
        host: "library.example",
        hostname: "library.example",
        href: "https://library.example/reports?id=1",
        protocol: "https:",
        search: "?id=1",
        pathname: "/reports",
        origin: "https://library.example",
      },
      navigator: { language: "en-US", userAgent: "TestBrowser" },
      referrer: "https://library.example/",
      viewport: { height: 800, width: 1280 },
      loadTime: 42,
      zoom: 2,
      sessionId: "session",
      pageId: "page",
      pageStartedAt: 1_000,
      now: 1_500,
    })

    expect(payload.pathname).toBe("/reports")
    expect(payload.loadTime).toBe("42")
    expect(payload.userAgent).toBe("TestBrowser")
    expect(payload.screenWidth).toBe("1280")
    expect(payload.pageTime).toBe(500)
    expect(payload.zoom).toBe(2)
  })

  it("ignores extension and opaque script errors", () => {
    expect(
      shouldIgnoreBrowserError({
        errorMsg: "boom",
        url: "chrome-extension://abc/content.js",
      }),
    ).toBe(true)
    expect(shouldIgnoreBrowserError({ errorMsg: "Script error.", url: "" })).toBe(true)
    expect(
      shouldIgnoreBrowserError({
        errorMsg: "Cannot read properties of undefined",
        url: "https://library.example/reports",
      }),
    ).toBe(false)
  })

  it("posts uncaught errors as a fatal trace log", () => {
    expect(
      buildTraceBody({
        msg: "Uncaught Exception",
        errorMsg: "boom",
        url: "https://library.example/reports",
      }),
    ).toEqual({
      lg: [
        {
          l: 6000,
          m: JSON.stringify({
            msg: "Uncaught Exception",
            errorMsg: "boom",
            url: "https://library.example/reports",
          }),
          n: "onerrorLogger",
        },
      ],
    })
  })
})
