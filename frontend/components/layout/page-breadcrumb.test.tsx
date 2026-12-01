import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"

describe("PageBreadcrumb", () => {
  it("renders Home, then the section, then the item", () => {
    render(
      <PageBreadcrumb
        items={[
          { label: "Terms", href: "/terms" },
          { label: "Average Length of Stay" },
        ]}
      />,
    )

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" })
    const labels = Array.from(nav.querySelectorAll("li")).map((item) =>
      item.textContent?.replace("/", "").trim(),
    )

    expect(labels).toEqual(["Home", "Terms", "Average Length of Stay"])
    expect(nav.querySelector("a")?.getAttribute("href")).toBe("/")
    expect(nav.querySelectorAll("a")[1]?.getAttribute("href")).toBe("/terms")
    expect(nav.querySelectorAll("a")).toHaveLength(2)
  })

  it("renders a list page as Home / section", () => {
    render(<PageBreadcrumb items={[{ label: "Initiatives" }]} />)

    const nav = screen.getByRole("navigation", { name: "Breadcrumb" })
    const labels = Array.from(nav.querySelectorAll("li")).map((item) =>
      item.textContent?.replace("/", "").trim(),
    )
    expect(labels).toEqual(["Home", "Initiatives"])
    expect(nav.textContent).not.toContain("Data Sorting")
    expect(nav.textContent).not.toContain("New Initiative")
  })
})
