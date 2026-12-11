import { render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { AuthUser } from "@/lib/auth"
import type { UserPage } from "@/lib/users/types"

const { getTokenMock, getCurrentUserMock, getUserPageMock, getUserStarsMock, getUserGroupsMock, getUserSubscriptionsMock, getUserHistoryMock, redirectMock } =
  vi.hoisted(() => ({
    getTokenMock: vi.fn<() => Promise<string | null>>(),
    getCurrentUserMock: vi.fn<() => Promise<AuthUser | null>>(),
    getUserPageMock: vi.fn(),
    getUserStarsMock: vi.fn(),
    getUserGroupsMock: vi.fn(),
    getUserSubscriptionsMock: vi.fn(),
    getUserHistoryMock: vi.fn(),
    redirectMock: vi.fn((path: string) => {
      throw new Error(`NEXT_REDIRECT:${path}`)
    }),
  }))

vi.mock("@/lib/auth", () => ({
  getToken: getTokenMock,
  getCurrentUser: getCurrentUserMock,
}))

vi.mock("@/lib/users/api", () => ({
  getUserPage: getUserPageMock,
  getUserStars: getUserStarsMock,
  getUserGroups: getUserGroupsMock,
  getUserSubscriptions: getUserSubscriptionsMock,
  getUserHistory: getUserHistoryMock,
}))

vi.mock("next/navigation", () => ({
  redirect: redirectMock,
}))

vi.mock("next/image", () => ({
  default: (props: { alt?: string }) => <img alt={props.alt ?? ""} />,
}))

vi.mock("@/components/layout/library-shell", () => ({
  LibraryShell: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="library-shell">{children}</div>
  ),
}))

vi.mock("@/components/users/user-page-tabs", () => ({
  UserPageTabs: () => <div data-testid="user-page-tabs" />,
}))

vi.mock("@/components/users/user-page-url-sync", () => ({
  UserPageUrlSync: () => null,
}))

import UsersPage from "./page"

const stubUser: AuthUser = {
  username: "jdoe",
  fullname: "Jane Doe",
  userId: "42",
  roles: [],
  permissions: [],
  adminEnabled: false,
}

const stubPage: UserPage = {
  user: {
    id: 42,
    username: "jdoe",
    displayName: "Jane Doe",
    fullName: "Jane Doe",
    firstName: "Jane",
  },
  viewer: { id: 42, isCurrentUser: true, isAdministrator: false },
  permissions: {
    canViewOtherUsers: false,
    canViewGroups: true,
    canViewAnalytics: false,
    canEditOtherUsers: false,
    canToggleAdminMode: false,
    canEditWorkspace: false,
  },
  tabs: {
    starsVisible: true,
    subscriptionsVisible: true,
    groupsVisible: true,
    activityVisible: true,
    runListVisible: true,
    atlasHistoryVisible: true,
    analyticsVisible: false,
  },
  defaultReportTypeIds: [],
  features: { userProfilesEnabled: true },
}

describe("UsersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getTokenMock.mockResolvedValue("token")
    getCurrentUserMock.mockResolvedValue(stubUser)
    getUserPageMock.mockResolvedValue({ data: stubPage, error: null })
    getUserStarsMock.mockResolvedValue({ data: { favorites: [] }, error: null })
    getUserGroupsMock.mockResolvedValue({ data: [], error: null })
    getUserSubscriptionsMock.mockResolvedValue({ data: [], error: null })
    getUserHistoryMock.mockResolvedValue({
      data: {
        atlasHistory: [],
        reportEdits: [],
        initiativeEdits: [],
        collectionEdits: [],
        termEdits: [],
      },
      error: null,
    })
  })

  it("redirects anonymous visitors to login with returnTo", async () => {
    getTokenMock.mockResolvedValue(null)

    await expect(UsersPage({ searchParams: Promise.resolve({}) })).rejects.toThrow(
      "NEXT_REDIRECT:/auth/login?returnTo=%2Fusers",
    )
  })

  it("loads the signed-in profile when /users has no id query", async () => {
    render(await UsersPage({ searchParams: Promise.resolve({}) }))

    expect(screen.getByTestId("library-shell")).toBeInTheDocument()
    expect(screen.getByTestId("user-page-tabs")).toBeInTheDocument()
    expect(getUserPageMock).toHaveBeenCalledWith(42)
  })
})