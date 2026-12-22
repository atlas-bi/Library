import { describe, expect, it } from "vitest"
import { isSafeLogoSrc, sanitizeGlobalCss } from "./css"

describe("sanitizeGlobalCss", () => {
  it("escapes closing style tags", () => {
    expect(sanitizeGlobalCss("body{}</style><script>alert(1)</script>")).toBe(
      "body{}<\\/style><script>alert(1)</script>",
    )
  })

  it("returns empty string for missing css", () => {
    expect(sanitizeGlobalCss(null)).toBe("")
    expect(sanitizeGlobalCss("")).toBe("")
  })
})

describe("isSafeLogoSrc", () => {
  it("allows data, relative, and http(s) image sources", () => {
    expect(isSafeLogoSrc("data:image/png;base64,abc")).toBe(true)
    expect(isSafeLogoSrc("/logo.svg")).toBe(true)
    expect(isSafeLogoSrc("https://cdn.example/logo.png")).toBe(true)
  })

  it("rejects javascript and protocol-relative sources", () => {
    expect(isSafeLogoSrc("javascript:alert(1)")).toBe(false)
    expect(isSafeLogoSrc("//evil.example/logo.png")).toBe(false)
    expect(isSafeLogoSrc("")).toBe(false)
  })
})
