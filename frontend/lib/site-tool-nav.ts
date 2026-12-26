import { hasPermission } from "@/lib/auth/auth-service"
import type { AuthUser } from "@/lib/auth/types"

/** Matches Razor wrench menu visibility for Maintenance Tasks (`/tasks`). */
export function canAccessMaintenanceTasksNav(user: AuthUser | null): boolean {
  if (!user) return false
  return (
    hasPermission(user, "Edit User Permissions") ||
    hasPermission(user, "Edit Role Permissions") ||
    hasPermission(user, "Create Parameters") ||
    hasPermission(user, "Delete Parameters")
  )
}

/** Matches Razor: Report Activity link requires View Site Analytics. */
export function canAccessReportActivityNav(user: AuthUser | null): boolean {
  return !!user && hasPermission(user, "View Site Analytics")
}