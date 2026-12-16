import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { createInitiativeAction, updateInitiativeAction } from "@/lib/initiatives/actions"
import { InitiativeForm } from "./initiative-form"

const pushMock = vi.fn()

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}))

vi.mock("@/lib/initiatives/actions", () => ({
  createInitiativeAction: vi.fn(),
  updateInitiativeAction: vi.fn(),
  searchInitiativeUsersAction: vi.fn(async () => [
    { id: 7, name: "Patel, Maya", description: "maya@example.com" },
  ]),
}))

vi.mock("./linked-collection-picker", () => ({
  LinkedCollectionPicker: () => <div data-testid="collection-picker" />,
}))

const LOOKUPS = {
  financialImpacts: [
    { id: 1, name: "High" },
    { id: 2, name: "Low" },
  ],
  strategicImportances: [
    { id: 10, name: "Critical" },
    { id: 11, name: "Nice to have" },
  ],
}

describe("InitiativeForm", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("wires markdown toolbar formatting into the description", async () => {
    const user = userEvent.setup()
    render(
      <InitiativeForm
        mode="create"
        cancelHref="/initiatives"
        financialImpacts={LOOKUPS.financialImpacts}
        strategicImportances={LOOKUPS.strategicImportances}
      />,
    )

    const description = screen.getByLabelText(/^description$/i)
    if (!(description instanceof HTMLTextAreaElement)) {
      throw new Error("Expected the description field to be a textarea")
    }
    await user.click(description)
    await user.type(description, "hello")
    description.setSelectionRange(0, 5)
    await user.click(screen.getByRole("button", { name: /^bold$/i }))

    expect(description).toHaveValue("**hello**")
  })

  it("toggles description preview", async () => {
    const user = userEvent.setup()
    render(
      <InitiativeForm
        mode="create"
        cancelHref="/initiatives"
        financialImpacts={LOOKUPS.financialImpacts}
        strategicImportances={LOOKUPS.strategicImportances}
      />,
    )

    await user.type(screen.getByLabelText(/^description$/i), "preview me")
    await user.click(screen.getByRole("button", { name: /^preview$/i }))

    expect(screen.getByText("preview me")).toBeInTheDocument()
    expect(screen.queryByLabelText(/^description$/i)).not.toBeInTheDocument()
  })

  it("selects operations owner from user typeahead with a real id", async () => {
    const user = userEvent.setup()
    vi.mocked(createInitiativeAction).mockResolvedValueOnce({
      data: { id: 99, name: "Ops" } as never,
      error: null,
    })

    render(
      <InitiativeForm
        mode="create"
        cancelHref="/initiatives"
        financialImpacts={LOOKUPS.financialImpacts}
        strategicImportances={LOOKUPS.strategicImportances}
      />,
    )

    await user.type(screen.getByLabelText(/^operations owner$/i), "pat")
    await user.click(await screen.findByRole("button", { name: /patel, maya/i }))
    await user.type(screen.getByLabelText(/^name$/i), "Growth")
    await user.click(screen.getByRole("button", { name: /save/i }))

    await waitFor(() => {
      expect(createInitiativeAction).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Growth",
          operationOwnerId: 7,
        }),
      )
    })
  })

  it("allows selecting financial impact and strategic importance", async () => {
    const user = userEvent.setup()
    vi.mocked(createInitiativeAction).mockResolvedValueOnce({
      data: { id: 5, name: "Impact" } as never,
      error: null,
    })

    render(
      <InitiativeForm
        mode="create"
        cancelHref="/initiatives"
        financialImpacts={LOOKUPS.financialImpacts}
        strategicImportances={LOOKUPS.strategicImportances}
      />,
    )

    await user.type(screen.getByLabelText(/^name$/i), "Impact Work")
    await user.selectOptions(screen.getByLabelText(/^financial impact$/i), "1")
    await user.selectOptions(screen.getByLabelText(/^strategic importance$/i), "10")
    await user.click(screen.getByRole("button", { name: /save/i }))

    await waitFor(() => {
      expect(createInitiativeAction).toHaveBeenCalledWith(
        expect.objectContaining({
          financialImpact: 1,
          strategicImportance: 10,
        }),
      )
    })
  })

  it("preserves edit payload without wiping fields and supports hidden", async () => {
    const user = userEvent.setup()
    vi.mocked(updateInitiativeAction).mockResolvedValueOnce({
      data: { id: 3, name: "Existing" } as never,
      error: null,
    })

    render(
      <InitiativeForm
        mode="edit"
        cancelHref="/initiatives?id=3"
        financialImpacts={LOOKUPS.financialImpacts}
        strategicImportances={LOOKUPS.strategicImportances}
        initial={{
          id: 3,
          name: "Existing",
          description: "Keep me",
          purpose: "Should not be sent as null wipe",
          hidden: "N",
          financialImpact: { id: 2, name: "Low" },
          strategicImportance: { id: 11, name: "Nice to have" },
          operationOwner: { id: 4, fullName: "Kim, Daniel" },
          collections: [],
        }}
      />,
    )

    expect(screen.getByLabelText(/^name$/i)).toHaveValue("Existing")
    expect(screen.getByLabelText(/^description$/i)).toHaveValue("Keep me")
    expect(screen.getByLabelText(/^financial impact$/i)).toHaveValue("2")
    expect(screen.getByLabelText(/hide initiative/i)).not.toBeChecked()

    await user.click(screen.getByLabelText(/hide initiative/i))
    await user.click(screen.getByRole("button", { name: /save/i }))

    await waitFor(() => {
      expect(updateInitiativeAction).toHaveBeenCalledWith(
        3,
        expect.objectContaining({
          name: "Existing",
          description: "Keep me",
          operationOwnerId: 4,
          financialImpact: 2,
          strategicImportance: 11,
          hidden: "Y",
        }),
      )
    })

    const body = vi.mocked(updateInitiativeAction).mock.calls[0][1]
    expect(body).not.toHaveProperty("purpose")
    expect(body).not.toHaveProperty("financialImpactId")
  })

  it("associates labels with controls", () => {
    render(
      <InitiativeForm
        mode="create"
        cancelHref="/initiatives"
        financialImpacts={LOOKUPS.financialImpacts}
        strategicImportances={LOOKUPS.strategicImportances}
      />,
    )

    expect(screen.getByLabelText(/^name$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^description$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^operations owner$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^executive owner$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^financial impact$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/^strategic importance$/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/hide initiative/i)).toBeInTheDocument()
  })
})
