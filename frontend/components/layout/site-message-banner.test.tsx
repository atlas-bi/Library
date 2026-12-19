import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { SiteMessageBanner } from "./site-message-banner"

const searchParams = new URLSearchParams()

vi.mock("next/navigation", () => ({
  useSearchParams: () => searchParams,
}))

describe("SiteMessageBanner", () => {
  it("renders the site-wide message when value is empty", () => {
    searchParams.delete("msg")
    render(
      <SiteMessageBanner
        messages={[
          { id: 1, value: null, description: "Welcome to Atlas" },
          { id: 2, value: "12", description: "Hidden until msg=12" },
        ]}
      />,
    )

    expect(screen.getByText("Welcome to Atlas")).toBeDefined()
    expect(screen.queryByText("Hidden until msg=12")).toBeNull()
  })

  it("renders the URL message when msg matches", () => {
    searchParams.set("msg", "12")
    render(
      <SiteMessageBanner
        messages={[{ id: 2, value: "12", description: "Scheduled downtime tonight" }]}
      />,
    )

    expect(screen.getByText("Scheduled downtime tonight")).toBeDefined()
  })

  it("renders the config banner text", () => {
    searchParams.delete("msg")
    render(<SiteMessageBanner messages={[]} bannerText="Maintenance window" />)

    expect(screen.getByText("Maintenance window")).toBeDefined()
  })
})
