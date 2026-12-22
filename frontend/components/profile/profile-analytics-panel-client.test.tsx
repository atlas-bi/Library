import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { ProfileAnalyticsPanelClient } from "./profile-analytics-panel-client"

vi.mock("@/components/profile/profile-full-view", () => ({
  ProfileFullView: ({ type }: { type: string }) => (
    <div data-testid="profile-full-view">loaded:{type}</div>
  ),
}))

describe("ProfileAnalyticsPanelClient", () => {
  it("renders ProfileFullView for supported types", () => {
    render(<ProfileAnalyticsPanelClient id={1} type="report" />)
    expect(screen.getByTestId("profile-full-view")).toHaveTextContent("loaded:report")
  })

  it("shows a message instead of fetching for unsupported types", () => {
    render(<ProfileAnalyticsPanelClient id={9} type="initiative" />)
    expect(screen.queryByTestId("profile-full-view")).toBeNull()
    expect(
      screen.getByText(/profile analytics are not available for this initiative/i),
    ).toBeDefined()
  })
})
