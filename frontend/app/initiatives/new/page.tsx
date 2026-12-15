import Link from "next/link"
import { redirect } from "next/navigation"
import { InitiativeForm } from "@/components/initiatives/initiative-form"
import { LibraryShell } from "@/components/layout/library-shell"
import { Button } from "@/components/ui/button"
import { getCurrentUser, getToken, hasPermission } from "@/lib/auth"
import { getInitiativeLookupOptionsAction } from "@/lib/initiatives/actions"

export default async function NewInitiativePage() {
  const token = await getToken()
  if (!token) redirect("/auth/login")

  const currentUser = await getCurrentUser()
  const canCreateInitiative = !!currentUser && hasPermission(currentUser, "Create Initiative")
  const lookups = canCreateInitiative ? await getInitiativeLookupOptionsAction() : null

  const shellProps = {
    displayName: currentUser?.fullname || currentUser?.username || "Guest",
    isSignedIn: !!currentUser,
    isAdministrator: currentUser?.roles.includes("Administrator") ?? false,
    adminEnabled: currentUser?.adminEnabled ?? false,
  }

  if (!canCreateInitiative) {
    return (
      <LibraryShell {...shellProps} searchPlaceholder="search for initiatives..">
        <h1 className="atlas-home-heading">Access Denied</h1>
        <p className="text-sm text-muted-foreground">
          You do not have permission to create initiatives.
        </p>
        <Button asChild className="mt-6" variant="outline">
          <Link href="/initiatives">Back to initiatives</Link>
        </Button>
      </LibraryShell>
    )
  }

  return (
    <LibraryShell {...shellProps} searchPlaceholder="search for initiatives..">
      <InitiativeForm
        mode="create"
        cancelHref="/initiatives"
        financialImpacts={lookups?.financialImpacts}
        strategicImportances={lookups?.strategicImportances}
      />
    </LibraryShell>
  )
}
