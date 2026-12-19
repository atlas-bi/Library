import type { Metadata } from "next"
import Link from "next/link"
import { LibraryShell } from "@/components/layout/library-shell"
import { Button } from "@/components/ui/button"
import { getCurrentUser } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Mail",
  description: "The Atlas Library mailbox UI has been retired.",
}

export default async function MailPage() {
  const user = await getCurrentUser()

  return (
    <LibraryShell
      displayName={user?.fullname?.trim() || user?.username?.trim() || "Guest"}
      isSignedIn={Boolean(user)}
      isAdministrator={user?.roles.includes("Administrator") ?? false}
      adminEnabled={user?.adminEnabled ?? false}
      currentUserId={user?.userId ?? null}
    >
      <h1 className="atlas-home-heading">Mailbox retired</h1>
      <p className="mb-4 max-w-2xl text-sm text-muted-foreground">
        The standalone mailbox is no longer part of the Next.js Library. Share
        reports, collections, initiatives, and terms from those pages. Mail
        delivery still uses the existing mail API.
      </p>
      <Button asChild variant="outline">
        <Link href="/">Back to home</Link>
      </Button>
    </LibraryShell>
  )
}
