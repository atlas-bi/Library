import Link from "next/link"
import { ChevronsUpDown } from "lucide-react"
import { formatAnalyticsPercent } from "@/lib/analytics/format"
import type { ProfileBarItemDto } from "@/lib/profile/types"

function getBarTitle(item: ProfileBarItemDto) {
  return item.key?.trim() || item.title?.trim() || "Unknown"
}

function getBarSubtitle(item: ProfileBarItemDto) {
  return item.titleTwo ?? item.dateTitle ?? item.date ?? item.dateLabel ?? null
}

export function ProfileBarDataSection({
  title, // Fallback title
  items,
  defaultTitleTwo = "Runs",
}: {
  title: string
  items: ProfileBarItemDto[]
  defaultTitleTwo?: string
}) {
  if (items.length === 0) return null

  const first = items[0]
  const titleOne = first?.titleOne || title
  const dateTitle = first?.dateTitle || null
  const titleTwo = first?.titleTwo || defaultTitleTwo

  const hasDateColumn = !!dateTitle

  return (
    <div className="min-w-0 w-full">
      <table className="w-full table-fixed border-collapse text-xs md:text-sm">
        <colgroup>
          <col className={hasDateColumn ? "w-[42%]" : "w-[58%]"} />
          {hasDateColumn ? <col className="w-[26%]" /> : null}
          <col className={hasDateColumn ? "w-[32%]" : "w-[42%]"} />
        </colgroup>
        <thead>
          <tr className="border-b-0 text-left">
            <th className="pb-3 pr-2 font-bold">
              <div className="flex min-w-0 items-center gap-1 cursor-default">
                <span className="truncate">{titleOne}</span>
                <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
              </div>
            </th>
            {hasDateColumn ? (
              <th className="pb-3 px-2 font-bold">
                <div className="flex min-w-0 items-center gap-1 cursor-default">
                  <span className="truncate">{dateTitle}</span>
                  <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
                </div>
              </th>
            ) : null}
            <th className="pb-3 pl-2 font-bold text-right">
              <div className="flex items-center justify-end gap-1 cursor-default whitespace-nowrap">
                <span className="truncate">{titleTwo}</span>
                <ChevronsUpDown className="size-3 shrink-0 text-muted-foreground" />
              </div>
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, idx) => {
            const label = getBarTitle(item)
            const dateValue = item.date || ""
            
            // Format number e.g. 1,000
            const countFormatted = typeof item.count === "number" ? item.count.toLocaleString() : "0"

            return (
              <tr key={item.key || idx} className="group">
                <td className="py-2 pr-2 align-middle">
                  {item.href ? (
                    <Link
                      href={item.href}
                      title={label}
                      className="block truncate font-medium text-[var(--atlas-home-link,theme(colors.blue.600))] hover:underline"
                    >
                      {label}
                    </Link>
                  ) : (
                    <span
                      title={label}
                      className="block truncate font-medium text-[var(--atlas-home-link,theme(colors.blue.600))]"
                    >
                      {label}
                    </span>
                  )}
                </td>

                {hasDateColumn ? (
                  <td
                    className="py-2 px-2 align-middle truncate text-muted-foreground"
                    title={dateValue || undefined}
                  >
                    {dateValue}
                  </td>
                ) : null}

                <td className="py-2 pl-2 align-middle text-right">
                  <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                    <strong className="shrink-0 text-foreground">{countFormatted}</strong>
                    {typeof item.percent === "number" ? (
                      <div className="relative inline-flex h-5 min-w-[2.25rem] shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[rgba(38,128,235,0.1)]">
                        <div 
                          className="absolute left-0 top-0 bottom-0 bg-[rgba(38,128,235,0.2)]" 
                          style={{ width: `${Math.min(100, Math.round(item.percent * 100))}%` }} 
                        />
                        <span className="relative z-10 text-[10px] font-bold text-muted-foreground px-1">
                          {formatAnalyticsPercent(item.percent)}
                        </span>
                      </div>
                    ) : null}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function ProfileBarDataGrid({
  type,
  id,
  users,
  reports,
  fails,
}: {
  type: string
  id: number
  users: ProfileBarItemDto[]
  reports: ProfileBarItemDto[]
  fails: ProfileBarItemDto[]
}) {
  const showUsers = type !== "user" && users.length > 0
  const showReports = (type === "user" || type === "term" || type === "collection" || (type === "report" && id === -1)) && reports.length > 0
  const showFails = fails.length > 0
  const showAllThreePanels = showUsers && showReports && showFails

  // If no data to show, render nothing (which matches Razor empty state)
  if (!showUsers && !showReports && !showFails) {
    return null
  }

  return (
    <div className="grid grid-cols-1 gap-x-6 gap-y-6 pt-4 min-[1024px]:grid-cols-2 xl:grid-cols-3">
      {showUsers ? (
        <div className="min-w-0">
          <ProfileBarDataSection title="Top Users" items={users} />
        </div>
      ) : null}
      {showReports ? (
        <div className="min-w-0">
          <ProfileBarDataSection title="Top Reports" items={reports} />
        </div>
      ) : null}
      {showFails ? (
        <div
          className={
            showAllThreePanels ? "min-w-0 min-[1024px]:col-span-2 xl:col-span-1" : "min-w-0"
          }
        >
          <ProfileBarDataSection title="Failed Runs" items={fails} defaultTitleTwo="Fails" />
        </div>
      ) : null}
    </div>
  )
}
