import Link from "next/link"
import type { HomeSharedWithMeItem } from "@/lib/home/types"

export function HomeSharedWithMeRail({ items }: { items: HomeSharedWithMeItem[] }) {
  if (items.length === 0) {
    return null
  }

  return (
    <aside className="sticky top-20 self-start space-y-3 rounded-md border border-border bg-white p-4">
      <strong className="block text-sm text-foreground">Shared With Me</strong>
      <ul className="space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            {item.href ? (
              <Link href={item.href} className="text-primary hover:underline">
                {item.name}
              </Link>
            ) : (
              item.name
            )}
            {item.sharedFrom ? (
              <div className="text-xs text-muted-foreground">
                Shared by {item.sharedFrom}
                {item.shareDate ? ` on ${item.shareDate}` : ""}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </aside>
  )
}
