import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { ProfileBarDataGrid, ProfileBarDataSection } from "./profile-bar-data-section"
import type { ProfileBarItemDto } from "@/lib/profile/types"

describe("ProfileBarDataSection", () => {
  it("shows row labels from key instead of section title metadata", () => {
    const items: ProfileBarItemDto[] = [
      {
        key: "Jane Analyst",
        count: 3,
        percent: 1 / 3,
        title: "Top Users",
        titleOne: "Top Users",
        titleTwo: "Runs",
      },
    ]

    render(<ProfileBarDataSection title="Top Users" items={items} />)

    expect(screen.getByText("Jane Analyst")).toBeDefined()
    expect(screen.queryByRole("cell", { name: "Top Users" })).toBeNull()
  })

  it("formats fractional percents as whole percentages", () => {
    const items: ProfileBarItemDto[] = [
      {
        key: "Report Alpha",
        count: 2,
        percent: 0.3333333333333333,
        titleOne: "Top Reports",
      },
    ]

    render(<ProfileBarDataSection title="Top Reports" items={items} />)

    expect(screen.getByText("33%")).toBeDefined()
    expect(screen.queryByText("0.3333333333333333%")).toBeNull()
  })

  it("uses a fixed table layout so metric columns do not overlap", () => {
    const items: ProfileBarItemDto[] = [
      {
        key: "A very long report name that should truncate instead of overlapping",
        count: 1204,
        percent: 0.4,
        titleOne: "Top Reports",
        titleTwo: "Runs",
        dateTitle: "Last Run",
        date: "11/01/2026",
      },
    ]

    const { container } = render(<ProfileBarDataSection title="Top Reports" items={items} />)

    const table = container.querySelector("table")
    expect(table?.className).toContain("table-fixed")
  })
})

describe("ProfileBarDataGrid", () => {
  it("wraps each panel in a min-width zero container for grid overflow", () => {
    const item: ProfileBarItemDto = {
      key: "Report",
      count: 1,
      percent: 1,
      titleOne: "Top Reports",
      titleTwo: "Runs",
    }

    const { container } = render(
      <ProfileBarDataGrid type="term" id={1} users={[item]} reports={[item]} fails={[item]} />,
    )

    expect(container.querySelectorAll(".min-w-0").length).toBeGreaterThanOrEqual(3)
  })
})
