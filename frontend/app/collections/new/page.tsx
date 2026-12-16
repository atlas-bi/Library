import Link from "next/link"
import { redirect } from "next/navigation"
import { CollectionForm } from "@/components/collections/collection-form"
import { LibraryShell } from "@/components/layout/library-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { type AuthUser, getCurrentUser, getToken, hasPermission } from "@/lib/auth"

function getShellProps(user: AuthUser | null) {
  return {
    displayName: user?.fullname || user?.username || "Guest",
    isSignedIn: !!user,
    isAdministrator: !!user && user.roles.includes("Administrator"),
    adminEnabled: user?.adminEnabled ?? false,
  }
}

export default async function NewCollectionPage() {
  const token = await getToken()
  if (!token) redirect("/auth/login")

  const user = await getCurrentUser()
  const shellProps = getShellProps(user)

  if (!user || !hasPermission(user, "Create Collection")) {
    return (
      <LibraryShell {...shellProps} searchPlaceholder="search for collections..">
        <div className="mx-auto max-w-3xl px-4 py-10">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Permission required</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                You need the Create Collection permission to add collections.
              </p>
              <Button asChild variant="outline">
                <Link href="/collections">Back to collections</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </LibraryShell>
    )
  }

  return (
    <LibraryShell {...shellProps} searchPlaceholder="search for collections..">
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <div className="text-sm text-muted-foreground">
          <Link href="/collections" className="hover:underline">
            Collections
          </Link>
          <span className="px-1">/</span>
          <span>New</span>
        </div>
        <CollectionForm mode="create" cancelHref="/collections" />
      </div>
    </LibraryShell>
  )
}
