import { describe, expect, it } from "vitest"
import { isProfileAnalyticsTypeSupported } from "./supported-types"

describe("isProfileAnalyticsTypeSupported", () => {
  it.each(["report", "term", "collection", "user", "group", "Report", "USER"])(
    "allows %s",
    (type) => {
      expect(isProfileAnalyticsTypeSupported(type)).toBe(true)
    },
  )

  it.each(["initiative", "mail", "", "unknown"])("rejects %s", (type) => {
    expect(isProfileAnalyticsTypeSupported(type)).toBe(false)
  })
})
