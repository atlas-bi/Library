import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { TooltipProvider } from "@/components/ui/tooltip"
import { toggleStarAction } from "@/app/interactions/actions"
import type { InitiativeDetailDto } from "@/lib/initiatives/types"
import { InitiativeDetail } from "./initiative-detail"

vi.mock("@/app/interactions/actions", () => ({
  toggleStarAction: vi.fn(),
}))

vi.mock("@/lib/initiatives/actions", () => ({
  deleteInitiativeAction: vi.fn(),
}))

// Mock the next/navigation router
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}))

const renderDetail = (ui: ReactNode) => render(<TooltipProvider>{ui}</TooltipProvider>)

describe("InitiativeDetail", () => {
  const mockData: InitiativeDetailDto = {
    id: 1,
    name: "Test Initiative",
    operationOwner: { id: 10, fullName: "Alice Operator", username: "alice" },
    executiveOwner: { id: 20, fullName: "Bob Exec", username: "bob" },
    lastUpdatedBy: { id: 30, fullName: "Charlie Editor", username: "charlie" },
  }

  it("renders user links when canViewOtherUser is true (default)", () => {
    renderDetail(<InitiativeDetail data={mockData} canViewOtherUser={true} />)

    // They should be links (<a> tags)
    expect(screen.getByRole("link", { name: "Alice Operator" })).toBeDefined()
    expect(screen.getByRole("link", { name: "Bob Exec" })).toBeDefined()
    expect(screen.getByRole("link", { name: "Charlie Editor" })).toBeDefined()
  })

  it("renders user plain text when canViewOtherUser is false", () => {
    renderDetail(<InitiativeDetail data={mockData} canViewOtherUser={false} />)

    // They should NOT be links
    expect(screen.queryByRole("link", { name: "Alice Operator" })).toBeNull()
    expect(screen.queryByRole("link", { name: "Bob Exec" })).toBeNull()
    expect(screen.queryByRole("link", { name: "Charlie Editor" })).toBeNull()

    // The text should still exist on the page
    expect(screen.getByText("Alice Operator")).toBeDefined()
    expect(screen.getByText("Bob Exec")).toBeDefined()
    expect(screen.getByText("Charlie Editor")).toBeDefined()
  })

  it("hides profile links when the API disables user profiles", () => {
    renderDetail(
      <InitiativeDetail
        data={{ ...mockData, canViewUserProfiles: false }}
        canViewOtherUser={true}
      />,
    )

    expect(screen.queryByRole("link", { name: "Alice Operator" })).toBeNull()
  })

  it("renders the complete API detail payload", () => {
    renderDetail(
      <InitiativeDetail
        data={{
          ...mockData,
          description: "Improve discharge coordination.",
          lastModifiedDisplay: "2 days ago",
          collections: [
            {
              id: 40,
              name: "Patient Flow Command Center",
              description: "Operational patient-flow reports.",
              starCount: 2,
            },
          ],
        }}
      />,
    )

    expect(screen.getByRole("heading", { name: "Test Initiative", level: 1 })).toBeDefined()
    expect(screen.getByText("Improve discharge coordination.")).toBeDefined()
    expect(screen.getByText("2 days ago")).toBeDefined()
    expect(screen.getByRole("link", { name: "Patient Flow Command Center" })).toBeDefined()
  })

  it("does not render a profile analytics sheet trigger (unsupported type)", () => {
    renderDetail(<InitiativeDetail data={mockData} />)

    expect(screen.queryByRole("button", { name: /open initiative profile/i })).toBeNull()
  })
})

describe("InitiativeDetail - Star Toggle", () => {
  const mockData: InitiativeDetailDto = {
    id: 1,
    name: "Test Initiative",
    isStarred: false,
    starCount: 5,
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("applies server values on successful toggle", async () => {
    const user = userEvent.setup()
    vi.mocked(toggleStarAction).mockResolvedValue({
      data: { type: "Initiative", id: 1, isStarred: true, count: 6 },
      error: undefined,
    })

    renderDetail(<InitiativeDetail data={mockData} />)

    const starButton = screen.getByRole("button", { name: /star this initiative/i })
    await user.click(starButton)

    // After the action resolves, count should match server response
    expect(await screen.findByText("6")).toBeDefined()
  })

  it("keeps the star count on failed toggle", async () => {
    const user = userEvent.setup()
    vi.mocked(toggleStarAction).mockResolvedValue({
      data: undefined,
      error: "service_unavailable",
    })

    renderDetail(<InitiativeDetail data={mockData} />)

    expect(screen.getByText("5")).toBeDefined()

    const starButton = screen.getByRole("button", { name: /star this initiative/i })
    await user.click(starButton)

    expect(await screen.findByText("5")).toBeDefined()
  })
})
