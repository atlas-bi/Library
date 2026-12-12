import Link from "next/link"
import { redirect } from "next/navigation"
import { loginPath, pathWithQuery } from "@/app/auth/return-path"
import { LibraryShell } from "@/components/layout/library-shell"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { ProfileFullView } from "@/components/profile/profile-full-view"
import { Button } from "@/components/ui/button"
import { loadProfileAnalyticsAction } from "@/app/profile/actions"
import { getCurrentUser, getToken } from "@/lib/auth"

type ProfileSearchParams = {
  id?: string
  type?: string
}

function getSingleValue(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") return value
  if (Array.isArray(value)) return value[0]
  return undefined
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
  const resolvedSearchParams = await searchParams
  const token = await getToken()
  if (!token) redirect(loginPath(pathWithQuery("/profile", resolvedSearchParams)))

  const currentUser = await getCurrentUser()

  const idRaw = getSingleValue(resolvedSearchParams.id)
  const typeRaw = getSingleValue(resolvedSearchParams.type)

  // Legacy Report Activity semantics: bare /profile (no params) → type=report, id=-1.
  // This is the global report-activity view. /users?id=X is the personal-profile route.
  // Do NOT redirect — inline the defaults directly to avoid an extra round-trip
  // and the stale-fallback risk from `resolvedType ?? "user"` if params are ever absent.

  const resolvedType = typeRaw ?? "report"
  const resolvedId = idRaw !== undefined ? Number(idRaw) : -1

  // Fetch initial data server-side for fast first paint
  const analyticsResult = await loadProfileAnalyticsAction(resolvedId, resolvedType)

  if (analyticsResult.error === "auth_required") {
    redirect(loginPath(pathWithQuery("/profile", resolvedSearchParams)))
  }

  const shellProps = {
    displayName: getShellDisplayName(currentUser),
    isSignedIn: Boolean(currentUser),
    isAdministrator: currentUser?.roles.includes("Administrator") ?? false,
    adminEnabled: currentUser?.adminEnabled ?? false,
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
