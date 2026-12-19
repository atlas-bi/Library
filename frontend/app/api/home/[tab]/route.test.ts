import { beforeEach, describe, expect, it, vi } from "vitest"
import type { AuthUser } from "@/lib/auth"

const { getCurrentUserMock, getHomeUserPageSummaryMock, getHomeTabPanelMock } = vi.hoisted(() => ({
  getCurrentUserMock: vi.fn<() => Promise<AuthUser | null>>(),
  getHomeUserPageSummaryMock: vi.fn(),
  getHomeTabPanelMock: vi.fn(),
}))

vi.mock("@/lib/auth", () => ({
  getCurrentUser: getCurrentUserMock,
}))

vi.mock("@/lib/home/api", () => ({
  getHomeUserPageSummary: getHomeUserPageSummaryMock,
  getHomeTabPanel: getHomeTabPanelMock,
}))

import { GET } from "./route"

const stubUser: AuthUser = {
  username: "admin",
  fullname: "Demo Admin",
  userId: "1",
  roles: ["Administrator"],
  permissions: [],
  adminEnabled: false,
}

describe("GET /api/home/[tab]", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    getCurrentUserMock.mockResolvedValue(stubUser)
    getHomeUserPageSummaryMock.mockResolvedValue({
      data: { defaultReportTypeIds: [1] },
      error: null,
    })
    getHomeTabPanelMock.mockResolvedValue({
      data: { kind: "stars", items: [] },
      error: null,
    })
  })

  it("returns 401 when the user is not signed in", async () => {
    getCurrentUserMock.mockResolvedValue(null)

    const response = await GET(new Request("http://localhost:3001/api/home/stars"), {
      params: Promise.resolve({ tab: "stars" }),
    })

    expect(response.status).toBe(401)
    await expect(response.json()).resolves.toEqual({ ok: false, error: "auth_required" })
  })

  it("returns 404 for an unknown tab", async () => {
    const response = await GET(new Request("http://localhost:3001/api/home/unknown"), {
      params: Promise.resolve({ tab: "unknown" }),
    })

    expect(response.status).toBe(404)
  })

  it("returns the requested home tab panel", async () => {
    const response = await GET(new Request("http://localhost:3001/api/home/stars"), {
      params: Promise.resolve({ tab: "stars" }),
    })

    expect(response.status).toBe(200)
    await expect(response.json()).resolves.toEqual({
      ok: true,
      data: { kind: "stars", items: [] },
    })
    expect(getHomeTabPanelMock).toHaveBeenCalledWith(1, [1], "stars")
  })
})
