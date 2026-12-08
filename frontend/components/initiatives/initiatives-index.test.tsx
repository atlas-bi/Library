import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi, beforeEach } from "vitest"
import { InitiativesIndex } from "./initiatives-index"
import { toggleStarAction } from "@/lib/initiatives/actions"

vi.mock("@/lib/initiatives/actions", () => ({
  toggleStarAction: vi.fn(),
}))

describe("InitiativesIndex", () => {
  const emptyData = {
    items: [],
    total: 0,
    page: 1,
    pageSize: 20,
  }

  it("renders the Create Initiative button when canCreateInitiative is true", () => {
    render(<InitiativesIndex data={emptyData} canCreateInitiative={true} />)

    expect(screen.getByRole("link", { name: /Create an Initiative/i })).toBeDefined()
  })

  it("hides the Create Initiative button when canCreateInitiative is false", () => {
    render(<InitiativesIndex data={emptyData} canCreateInitiative={false} />)

    expect(screen.queryByRole("link", { name: /Create an Initiative/i })).toBeNull()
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

    const { container } = render(<InitiativesIndex data={mockData as any} canCreateInitiative={false} />)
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

    render(<InitiativesIndex data={mockData as any} canCreateInitiative={false} />)

    expect(screen.getByText("3")).toBeDefined()

    const starButton = screen.getByRole("button", { name: /star/i })
    await user.click(starButton)

    expect(await screen.findByText("3")).toBeDefined()
    expect(alertMock).toHaveBeenCalled()

    alertMock.mockRestore()
  })
})
