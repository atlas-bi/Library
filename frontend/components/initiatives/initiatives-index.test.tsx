import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactElement } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TooltipProvider } from "@/components/ui/tooltip"
import { toggleStarAction } from "@/lib/initiatives/actions"
import { InitiativesIndex } from "./initiatives-index"

vi.mock("@/lib/initiatives/actions", () => ({
  toggleStarAction: vi.fn(),
}))

vi.mock("@/app/interactions/actions", () => ({
  submitFeedbackAction: vi.fn(),
}))

const renderIndex = (ui: ReactElement) => render(<TooltipProvider>{ui}</TooltipProvider>)

describe("InitiativesIndex", () => {
  const emptyData = {
    items: [],
    total: 0,
    page: 1,
    pageSize: 20,
  }

  it("renders the Create Initiative button when canCreateInitiative is true", () => {
    renderIndex(<InitiativesIndex data={emptyData} canCreateInitiative={true} />)

    expect(screen.getByRole("link", { name: /Create an Initiative/i })).toBeDefined()
  })

  it("hides the Create Initiative button when canCreateInitiative is false", () => {
    renderIndex(<InitiativesIndex data={emptyData} canCreateInitiative={false} />)

    expect(screen.queryByRole("link", { name: /Create an Initiative/i })).toBeNull()
  })
})

describe("InitiativesIndex - Feedback", () => {
  const mockData = {
    items: [{ id: 7, name: "Care Coordination", description: "Improve handoffs", isStarred: false, starCount: 0 }],
    total: 1,
    page: 1,
    pageSize: 20,
    features: { feedbackEnabled: true, sharingEnabled: false },
  }

  it("opens EntityFeedbackDialog when Feedback is clicked", async () => {
    const user = userEvent.setup()
    renderIndex(<InitiativesIndex data={mockData as any} canCreateInitiative={false} />)

    await user.click(screen.getByRole("button", { name: /provide feedback/i }))

    expect(await screen.findByRole("heading", { name: /share feedback/i })).toBeDefined()
    expect(screen.getByRole("dialog")).toBeDefined()
  })
})

describe("InitiativesIndex - Star Toggle", () => {
  const mockData = {
    items: [
      { id: 1, name: "Initiative A", isStarred: false, starCount: 3 },
    ],
    total: 1,
    page: 1,
    pageSize: 20,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("applies server values on successful toggle", async () => {
    const user = userEvent.setup()
    vi.mocked(toggleStarAction).mockResolvedValue({
      data: { type: "Initiative", id: 1, isStarred: true, count: 4 },
      error: null,
    })

    const { container } = renderIndex(
      <InitiativesIndex data={mockData as any} canCreateInitiative={false} />,
    )
    expect(container.querySelector(".atlas-snippet-card")).toBeTruthy()

    const starButton = screen.getByRole("button", { name: /star/i })
    await user.click(starButton)

    expect(await screen.findByText("4")).toBeDefined()
  })

  it("reverts UI on failed toggle", async () => {
    const user = userEvent.setup()
    const alertMock = vi.spyOn(window, "alert").mockImplementation(() => { })
    vi.mocked(toggleStarAction).mockResolvedValue({
      data: null,
      error: "service_unavailable",
    })

    renderIndex(<InitiativesIndex data={mockData as any} canCreateInitiative={false} />)

    expect(screen.getByText("3")).toBeDefined()

    const starButton = screen.getByRole("button", { name: /star/i })
    await user.click(starButton)

    expect(await screen.findByText("3")).toBeDefined()
    expect(alertMock).toHaveBeenCalled()

    alertMock.mockRestore()
  })
})
