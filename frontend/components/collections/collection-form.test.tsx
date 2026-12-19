import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createCollectionAction, updateCollectionAction } from "@/app/collections/actions"
import { CollectionForm } from "./collection-form"

vi.mock("@/app/collections/actions", () => ({
  createCollectionAction: vi.fn(),
  updateCollectionAction: vi.fn(),
  searchCollectionReportsAction: vi.fn(async () => []),
  searchCollectionTermsAction: vi.fn(async () => []),
}))

describe("CollectionForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("requires a name before creating a collection", async () => {
    const user = userEvent.setup()
    render(<CollectionForm mode="create" cancelHref="/collections" />)

    await user.click(screen.getByRole("button", { name: /Save/i }))

    expect(await screen.findByText("Name is required.")).toBeInTheDocument()
    expect(createCollectionAction).not.toHaveBeenCalled()
  })

  it("submits a named collection", async () => {
    const user = userEvent.setup()
    vi.mocked(createCollectionAction).mockResolvedValue(undefined)
    render(<CollectionForm mode="create" cancelHref="/collections" />)

    await user.type(screen.getByLabelText("Name"), "Care Coordination")
    await user.click(screen.getByRole("button", { name: /Save/i }))

    expect(createCollectionAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Care Coordination" }),
    )
    expect(updateCollectionAction).not.toHaveBeenCalled()
  })
})
