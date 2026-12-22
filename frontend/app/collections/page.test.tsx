import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { AuthUser } from "@/lib/auth"

const { getTokenMock, getCurrentUserMock, getCollectionsListMock, redirectMock } = vi.hoisted(
  () => ({
    getTokenMock: vi.fn<() => Promise<string | null>>(),
    getCurrentUserMock: vi.fn<() => Promise<AuthUser | null>>(),
    getCollectionsListMock: vi.fn(),
    redirectMock: vi.fn((path: string) => {
      throw new Error(`NEXT_REDIRECT:${path}`)
    }),
  }),
)

vi.mock("@/lib/auth", () => ({
  getToken: getTokenMock,
  getCurrentUser: getCurrentUserMock,
  hasPermission: (user: AuthUser, permission: AuthUser["permissions"][number]) =>
    user.adminEnabled || user.permissions.includes(permission),
}))

vi.mock("@/lib/collections/api", () => ({
  getCollectionsList: getCollectionsListMock,
  getCollectionById: vi.fn(),
  getCollectionReports: vi.fn(),
  getCollectionTerms: vi.fn(),
  getCollectionInitiatives: vi.fn(),
}))

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

vi.mock("@/components/layout/library-shell", () => ({
  LibraryShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="library-shell">{children}</div>
  ),
}))

import CollectionsPage from "./page"

const stubUser: AuthUser = {
  username: "admin",
  fullname: "Demo Admin",
  userId: "1",
  roles: ["Administrator"],
  permissions: [],
  adminEnabled: false,
}

describe("CollectionsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getTokenMock.mockResolvedValue("token")
    getCurrentUserMock.mockResolvedValue(stubUser)
  })

  it("shows safe copy when the collections list cannot be loaded", async () => {
    getCollectionsListMock.mockResolvedValue({
      data: null,
      error: "server_error",
      status: 500,
    })

    render(await CollectionsPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByText("Unable to load collections")).toBeInTheDocument()
    expect(screen.queryByText(/feat\/collections-api/)).not.toBeInTheDocument()
    expect(screen.queryByText(/API_URL is not configured/)).not.toBeInTheDocument()
    expect(screen.queryByText(/HTTP 500/)).not.toBeInTheDocument()
  })
})
