import Link from "next/link"
import type { HomeRunListPanel } from "@/lib/home/types"
import { normalizeRunListUrl } from "@/lib/profile/run-list-url"

export function HomeRunListPanelView({ panel }: { panel: HomeRunListPanel }) {
  if (panel.rows.length === 0) {
    return (
      <div className="atlas-home-card p-6 text-sm text-foreground">
        {panel.emptyMessage}
      </div>
    )
  }

  return (
    <div className="atlas-home-card overflow-hidden">
      <table className="atlas-home-table">
        <thead className="bg-transparent text-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">Report</th>
            <th className="px-4 py-3 font-semibold">Type</th>
            <th className="px-4 py-3 font-semibold">Runs</th>
            <th className="px-4 py-3 font-semibold">Last Run</th>
          </tr>
        </thead>
        <tbody>
          {panel.rows.map((row) => {
            const href = normalizeRunListUrl(row.href)
            return (
            <tr key={row.id} className="align-top">
              <td className="px-4 py-3 font-semibold text-foreground">
                {href ? (
                  <Link href={href} className="hover:underline">
                    {row.name}
                  </Link>
                ) : (
                  row.name
                )}
              </td>
              <td className="px-4 py-3">{row.type || "-"}</td>
              <td className="px-4 py-3">{typeof row.runs === "number" ? row.runs : "-"}</td>
              <td className="px-4 py-3">{row.lastRun || "-"}</td>
            </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
