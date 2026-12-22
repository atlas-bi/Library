import Link from "next/link"
import { LibraryShell } from "@/components/layout/library-shell"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"

export default async function NotFound() {
  const user = await getCurrentUser()

  return (
    <LibraryShell
      displayName={user?.fullname?.trim() || user?.username?.trim() || "Guest"}
      isSignedIn={Boolean(user)}
      isAdministrator={user?.roles.includes("Administrator") ?? false}
      adminEnabled={user?.adminEnabled ?? false}
      currentUserId={user?.userId ?? null}
    >
      <h1 className="atlas-home-heading">Page not found</h1>
      <p className="mb-4 text-sm text-muted-foreground">
        The page you requested does not exist or is no longer available.
      </p>
      <Button asChild variant="outline">
        <Link href="/">Back to home</Link>
      </Button>
    </LibraryShell>
  )
}
