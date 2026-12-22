import Link from "next/link"
import type { AnalyticsPageFilters } from "@/lib/analytics/types"

export function AnalyticsScopeNotice({ filters }: { filters: AnalyticsPageFilters }) {
  if (!filters.userId && !filters.groupId) {
    return null
  }

  const scopeLabel = filters.userId
    ? `user ID ${filters.userId}`
    : `group ID ${filters.groupId}`

  return (
    <div className="mb-4 rounded-md border border-info/30 bg-accent px-3 py-2 text-sm text-foreground">
      Showing analytics scoped to {scopeLabel}.{" "}
      <Link href="/analytics" className="text-link hover:underline">
        View all analytics
      </Link>
    </div>
  )
}
