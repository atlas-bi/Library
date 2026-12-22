import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { searchRecipientsAction, sendShareMailAction } from "@/app/interactions/actions"
import { ShareMailDialog } from "./share-mail-dialog"

vi.mock("@/app/interactions/actions", () => ({
  searchRecipientsAction: vi.fn(async () => [
    { id: 7, name: "Patel, Maya", type: "user", email: "maya@example.com" },
  ]),
  sendShareMailAction: vi.fn(async () => ({ data: { message: "Successfully shared." } })),
}))

vi.mock("@/components/interactions/interaction-tooltip", () => ({
  InteractionTooltip: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

describe("ShareMailDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("searches recipients and sends a share", async () => {
    const user = userEvent.setup()
    render(
      <ShareMailDialog shareName="Daily Census" shareUrl="http://localhost:3001/reports?id=1" />,
    )

    await user.click(screen.getByRole("button", { name: "Share" }))
    expect(await screen.findByRole("heading", { name: "Share Daily Census" })).toBeInTheDocument()

    await user.type(screen.getByLabelText("To:"), "Maya")
    await waitFor(() => {
      expect(searchRecipientsAction).toHaveBeenCalled()
    })
    await user.click(await screen.findByRole("button", { name: /Patel, Maya/ }))
    await user.click(screen.getByRole("button", { name: "Send" }))

    await waitFor(() => {
      expect(sendShareMailAction).toHaveBeenCalled()
    })
    expect(await screen.findByText("Successfully shared.")).toBeInTheDocument()
  })
})
