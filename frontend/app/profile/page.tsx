import Link from "next/link"
import { redirect } from "next/navigation"
import { LibraryShell } from "@/components/layout/library-shell"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { ProfileFullView } from "@/components/profile/profile-full-view"
import { Button } from "@/components/ui/button"
import { loadProfileAnalyticsAction } from "@/app/profile/actions"
import { type AuthUser, getCurrentUser, getToken, hasPermission } from "@/lib/auth"
import { getUserFriendlyErrorMessage } from "@/lib/errors"

type ProfileSearchParams = {
  id?: string
  type?: string
}

function getSingleValue(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value
  if (Array.isArray(value)) return value[0]
  return undefined
}

function canViewProfile(user: AuthUser | null, id: number, type: string): boolean {
  const kind = type.toLowerCase()
  if (kind === "group") return !!user && hasPermission(user, "View Groups")
  if (kind === "user") {
    return !!user && (user.userId === String(id) || hasPermission(user, "View Other User"))
  }
  return true
}

function getShellDisplayName(
  user: {
    fullname?: string | null
    username?: string | null
  } | null,
) {
  return user?.fullname?.trim() || user?.username?.trim() || "Guest"
}

export const metadata = {
  title: "Report Activity | Atlas",
  description: "View profile report activity, run history, stars, and subscriptions.",
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<ProfileSearchParams>
}) {
  const token = await getToken()
  if (!token) redirect("/auth/login")

  const currentUser = await getCurrentUser()
  const resolvedSearchParams = await searchParams

  const idRaw = getSingleValue(resolvedSearchParams.id)
  const typeRaw = getSingleValue(resolvedSearchParams.type)

  // Legacy Report Activity semantics: bare /profile (no params) → type=report, id=-1.
  // This is the global report-activity view. /users?id=X is the personal-profile route.
  // Do NOT redirect — inline the defaults directly to avoid an extra round-trip
  // and the stale-fallback risk from `resolvedType ?? "user"` if params are ever absent.

  const resolvedType = typeRaw ?? "report"
  const resolvedId = idRaw !== undefined ? Number(idRaw) : -1

  const shellProps = {
    displayName: getShellDisplayName(currentUser),
    isSignedIn: Boolean(currentUser),
    isAdministrator: currentUser?.roles.includes("Administrator") ?? false,
    adminEnabled: currentUser?.adminEnabled ?? false,
  }

  if (!canViewProfile(currentUser, resolvedId, resolvedType)) {
    return (
      <LibraryShell {...shellProps}>
        <h1 className="text-2xl font-bold tracking-tight">Access denied</h1>
        <p className="text-sm text-muted-foreground">
          {getUserFriendlyErrorMessage("forbidden")}
        </p>
      </LibraryShell>
    )
  }

  // Fetch initial data server-side for fast first paint
  const analyticsResult = await loadProfileAnalyticsAction(resolvedId, resolvedType)

  if (analyticsResult.error === "auth_required") {
    redirect("/auth/login")
  }

  if (!analyticsResult.data) {
    return (
      <LibraryShell {...shellProps}>
        <div className="space-y-4">
          <h1 className="text-2xl font-bold tracking-tight">Unable to load profile</h1>
          <p className="text-sm text-muted-foreground">
            Profile analytics could not be loaded. The profile may not exist or you may not have
            access.
          </p>
          <Button asChild variant="outline">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </LibraryShell>
    )
  }

  return (
    <LibraryShell {...shellProps}>
      <PageBreadcrumb items={[{ label: "Report Activity" }]} />
      <ProfileFullView
        id={resolvedId}
        type={resolvedType}
        initialData={analyticsResult.data}
        variant="page"
      />
    </LibraryShell>
  )
}
