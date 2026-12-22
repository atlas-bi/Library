import { render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import type { AuthUser } from "@/lib/auth"

const { getCurrentUserMock } = vi.hoisted(() => ({
  getCurrentUserMock: vi.fn<() => Promise<AuthUser | null>>(),
}))

vi.mock("@/lib/auth", () => ({
  getCurrentUser: getCurrentUserMock,
}))

vi.mock("@/components/layout/library-shell", () => ({
  LibraryShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="library-shell">{children}</div>
  ),
}))

import NotFound from "./not-found"

describe("NotFound", () => {
  it("renders the missing page message inside LibraryShell", async () => {
    getCurrentUserMock.mockResolvedValue({
      username: "admin",
      fullname: "Demo Admin",
      userId: "1",
      roles: ["Administrator"],
      permissions: [],
      adminEnabled: true,
    })

    render(await NotFound())

    expect(screen.getByTestId("library-shell")).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/")
  })
})
