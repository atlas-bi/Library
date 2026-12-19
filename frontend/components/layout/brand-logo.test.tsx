import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { BrandLogo } from "./brand-logo"

describe("BrandLogo", () => {
  it("renders the default logo and wordmark", () => {
    render(<BrandLogo />)

    expect(screen.getByAltText("Atlas logo").getAttribute("src")).toBe("/logo.svg")
    expect(screen.getByText("library")).toBeDefined()
  })

  it("replaces the default logo when a custom source is configured", () => {
    render(<BrandLogo src="data:image/png;base64,abc" />)

    expect(screen.getByAltText("site logo").getAttribute("src")).toBe("data:image/png;base64,abc")
    expect(screen.queryByText("library")).toBeNull()
  })
})
