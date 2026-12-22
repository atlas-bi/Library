import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

vi.mock("@/lib/site-info", () => ({
  getSiteInfo: vi.fn(async () => ({
    orgName: "Example Healthcare",
    footerSubtitle: "Atlas was created by the Riverside Healthcare Analytics team.",
    version: "3.15.2",
  })),
}))

import { HomeFooter } from "./home-footer"

describe("HomeFooter", () => {
  it("renders org, subtitle, and version from site info", async () => {
    render(await HomeFooter())

    expect(
      screen.getByText("Atlas was created by the Riverside Healthcare Analytics team."),
    ).toBeInTheDocument()
    expect(screen.getByText(/Example Healthcare \| Release 3\.15\.2/)).toBeInTheDocument()
    expect(screen.queryByText(/3\.15\.2-alpha\.1/)).not.toBeInTheDocument()
  })
})
