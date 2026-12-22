import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

vi.mock("@/lib/auth", () => ({
  getCurrentUser: vi.fn(async () => null),
}))

vi.mock("@/components/layout/library-shell", () => ({
  LibraryShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="library-shell">{children}</div>
  ),
}))

import MailPage from "./page"

describe("MailPage", () => {
  it("explains that the mailbox UI is retired", async () => {
    render(await MailPage())

    expect(screen.getByTestId("library-shell")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Mailbox retired" })).toBeInTheDocument()
    expect(
      screen.getByText(/standalone mailbox is no longer part of the Next.js Library/i),
    ).toBeInTheDocument()
  })
})
