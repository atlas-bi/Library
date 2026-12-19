import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { UserStars } from "@/lib/users/types"
import { UserStarsWorkspace } from "./user-stars-workspace"

vi.mock("@/app/users/actions", () => ({
  createUserFolderAction: vi.fn(async () => ({ ok: true })),
  deleteUserFolderAction: vi.fn(async () => ({ ok: true })),
  reorderUserFavoritesAction: vi.fn(async () => ({ ok: true })),
  reorderUserFoldersAction: vi.fn(async () => ({ ok: true })),
  updateUserFavoriteFolderAssignmentAction: vi.fn(async () => ({ ok: true })),
  updateUserFolderAction: vi.fn(async () => ({ ok: true })),
}))

vi.mock("@/components/users/user-favorite-card", () => ({
  UserFavoriteCard: ({ item }: { item: { name?: string | null } }) => <div>{item.name}</div>,
}))

const stars: UserStars = {
  userId: 1,
  viewerUserId: 1,
  isCurrentUser: true,
  canEditWorkspace: true,
  permissions: {
    canCreateFolders: true,
    canRenameFolders: true,
    canDeleteFolders: true,
    canReorderFolders: true,
    canReorderFavorites: true,
    canMoveFavoritesToFolders: true,
    canToggleFavorites: true,
  },
  summary: {
    totalCount: 2,
    unsortedCount: 1,
    hasFolders: true,
    showUnsortedBucket: true,
  },
  filters: {
    hasReports: true,
    hasCollections: false,
    hasInitiatives: false,
    hasTerms: false,
    hasUsers: false,
    hasGroups: false,
    hasSearches: false,
    showQuickFilters: true,
  },
  folders: [
    { id: 10, name: "Daily Operations", rank: 1, itemCount: 1, canManage: true, canReorder: true },
  ],
  items: [
    {
      starId: 1,
      type: "report",
      typeLabel: "Report",
      folderId: 10,
      rank: 1,
      itemId: 1,
      name: "Average Length of Stay",
      canReorder: true,
      isStarred: true,
      starCount: 1,
      isCertified: false,
      isApproved: true,
      canOpenProfile: true,
      canShare: true,
      canRequestAccess: false,
      canRun: false,
      opensRunModal: false,
      canEditInEditor: false,
      canManageInEditor: false,
      tags: [],
      relatedCollectionNames: [],
    },
    {
      starId: 2,
      type: "report",
      typeLabel: "Report",
      folderId: null,
      rank: 2,
      itemId: 2,
      name: "Daily Census",
      canReorder: true,
      isStarred: true,
      starCount: 1,
      isCertified: false,
      isApproved: true,
      canOpenProfile: true,
      canShare: true,
      canRequestAccess: false,
      canRun: false,
      opensRunModal: false,
      canEditInEditor: false,
      canManageInEditor: false,
      tags: [],
      relatedCollectionNames: [],
    },
  ],
  suggestedReports: [],
}

describe("UserStarsWorkspace", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("filters starred items by the typed query", async () => {
    const user = userEvent.setup()
    render(<UserStarsWorkspace stars={stars} />)

    expect(screen.getByText("Average Length of Stay")).toBeInTheDocument()
    expect(screen.getByText("Daily Census")).toBeInTheDocument()

    await user.type(screen.getByLabelText("Filter starred items"), "census")

    expect(screen.queryByText("Average Length of Stay")).not.toBeInTheDocument()
    expect(screen.getByText("Daily Census")).toBeInTheDocument()
  })
})
