import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { TooltipProvider } from "@/components/ui/tooltip"
import type { InitiativeDetailDto } from "@/lib/initiatives/types"
import { InitiativeActionRail } from "./initiative-action-rail"

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
  }),
}))

const base: InitiativeDetailDto = {
  id: 3,
  name: "Readmission reduction",
  isStarred: false,
  starCount: 2,
  canEditInitiative: true,
  canDeleteInitiative: false,
}

describe("InitiativeActionRail", () => {
  it("renders the shared action rail chrome", () => {
    render(
      <TooltipProvider>
        <InitiativeActionRail
          data={base}
          canCreateInitiative
          profilePanel={<div>profile</div>}
        />
      </TooltipProvider>,
    )

    expect(screen.getByLabelText("Initiative actions")).toHaveClass("atlas-action-rail")
  })
})