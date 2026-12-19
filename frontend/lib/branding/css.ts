/** Neutralize style-tag breakout while leaving admin CSS otherwise intact. */
export function sanitizeGlobalCss(css: string | null | undefined): string {
  if (!css) return ""
  return css.replace(/<\/(style)/gi, "<\\/$1")
}

export function isSafeLogoSrc(src: string | null | undefined): src is string {
  if (!src) return false
  const value = src.trim()
  if (!value) return false
  if (value.startsWith("data:image/")) return true
  if (value.startsWith("/") && !value.startsWith("//")) return true
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}
