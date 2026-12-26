import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { AuthUser, Permission } from "@/lib/auth"

const { getTokenMock, getCurrentUserMock, searchLibraryMock, redirectMock } = vi.hoisted(() => ({
  getTokenMock: vi.fn<() => Promise<string | null>>(),
  getCurrentUserMock: vi.fn<() => Promise<AuthUser | null>>(),
  searchLibraryMock: vi.fn(),
  redirectMock: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`)
  }),
}))

vi.mock("@/lib/auth", () => ({
  getToken: getTokenMock,
  getCurrentUser: getCurrentUserMock,
  hasPermission: (user: AuthUser | null, permission: Permission) =>
    Boolean(user?.permissions.includes(permission)),
}))

vi.mock("@/lib/search/api", () => ({
  searchLibrary: searchLibraryMock,
}))

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

vi.mock("@/components/layout/library-shell", () => ({
  LibraryShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="library-shell">{children}</div>
  ),
}))

import SearchPage from "./page"

const stubUser: AuthUser = {
  username: "jdoe",
  fullname: "Jane Doe",
  userId: "1",
  roles: [],
  permissions: [],
  adminEnabled: false,
}

describe("SearchPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getTokenMock.mockResolvedValue("token")
    getCurrentUserMock.mockResolvedValue(stubUser)
  })

  it("wraps the search error state in LibraryShell", async () => {
    searchLibraryMock.mockResolvedValueOnce({ data: null, error: "network" })

    render(await SearchPage({ searchParams: Promise.resolve({ q: "census" }) }))

    expect(screen.getByTestId("library-shell")).toBeInTheDocument()
    expect(screen.getByText("Unable to load search")).toBeInTheDocument()
  })
})
