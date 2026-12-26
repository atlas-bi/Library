import { describe, expect, it } from "vitest"
import type { AuthUser } from "@/lib/auth/types"
import { canAccessMaintenanceTasksNav, canAccessReportActivityNav } from "@/lib/site-tool-nav"

function user(permissions: AuthUser["permissions"]): AuthUser {
  return {
    username: "tester",
    fullname: "Test User",
    userId: "1",
    roles: [],
    permissions,
    adminEnabled: false,
  }
}

describe("site tool nav permissions", () => {
  it("hides maintenance tasks unless the user has settings-admin permissions", () => {
    expect(canAccessMaintenanceTasksNav(null)).toBe(false)
    expect(canAccessMaintenanceTasksNav(user(["View Site Analytics"]))).toBe(false)
    expect(canAccessMaintenanceTasksNav(user(["Edit User Permissions"]))).toBe(true)
  })

  it("shows report activity only with View Site Analytics", () => {
    expect(canAccessReportActivityNav(user(["Edit User Permissions"]))).toBe(false)
    expect(canAccessReportActivityNav(user(["View Site Analytics"]))).toBe(true)
  })
})