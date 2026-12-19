"use client"

import { useState, useTransition } from "react"
import {
  updateSearchReportTypeTextAction,
  updateSearchVisibilityAction,
} from "@/app/settings/actions"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import type { SearchSettingsDto } from "@/lib/settings/types"

interface Props {
  initialData: SearchSettingsDto
}

export function SearchSettingsPanel({ initialData }: Props) {
  const [data, setData] = useState(initialData)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  // Track unsaved override names locally
  const [overrideInputs, setOverrideInputs] = useState<Record<number, string>>(
    Object.fromEntries(initialData.reportTypes.map((t) => [t.id, t.shortName ?? ""])),
  )

  function handleVisibilityToggle(type: string, visible: boolean, reportTypeId?: number) {
    const prev = data

    // Optimistic update
    setData((current) => {
      if (reportTypeId !== undefined) {
        return {
          ...current,
          reportTypes: current.reportTypes.map((t) =>
            t.id === reportTypeId ? { ...t, visible } : t,
          ),
        }
      }
      return {
        ...current,
        visibility: {
          ...current.visibility,
          [type]: visible ? "Y" : "N",
        },
      }
    })

    startTransition(async () => {
      setError(null)
      const res = await updateSearchVisibilityAction(type, visible, reportTypeId)
      if (res && "error" in res) {
        setError(res.error as string)
        setData(prev)
      }
    })
  }

  function handleSaveOverride(reportTypeId: number) {
    const text = overrideInputs[reportTypeId]?.trim() || null
    startTransition(async () => {
      setError(null)
      const res = await updateSearchReportTypeTextAction(reportTypeId, text)
      if (res && "error" in res) {
        setError(res.error as string)
      } else {
        setData((current) => ({
          ...current,
          reportTypes: current.reportTypes.map((t) =>
            t.id === reportTypeId ? { ...t, shortName: text ?? "" } : t,
          ),
        }))
      }
    })
  }

  const objects = [
    { key: "users", label: "Users" },
    { key: "groups", label: "Groups" },
    { key: "terms", label: "Terms" },
    { key: "initiatives", label: "Initiatives" },
    { key: "collections", label: "Collections" },
  ]

  return (
    <div className="space-y-10">
      <h2 className="text-[28px] font-bold font-serif text-foreground">Search Settings</h2>

      {error && (
        <div className="bg-red-50 text-red-600 border border-red-200 p-4 rounded-md">{error}</div>
      )}

      <div className="space-y-4">
        <h3 className="text-xl font-bold font-serif text-foreground">Visible Objects</h3>
        <div className="w-full">
          <table className="w-full text-[13px] text-left">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-2 font-bold text-gray-800 w-16"></th>
                <th className="py-2 font-bold text-gray-800">Object</th>
              </tr>
            </thead>
            <tbody>
              {objects.map((obj) => (
                <tr
                  key={obj.key}
                  className="border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-2.5 text-center align-middle">
                    <Switch
                      aria-label={`Show ${obj.label} in search`}
                      checked={data.visibility[obj.key] === "Y"}
                      disabled={isPending}
                      onCheckedChange={(checked) => handleVisibilityToggle(obj.key, checked)}
                    />
                  </td>
                  <td className="py-2.5 text-gray-800 font-medium">{obj.label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-xl font-bold font-serif text-foreground">Visible Report Types</h3>
        <div className="w-full">
          <table className="w-full text-[13px] text-left">
            <thead>
              <tr className="border-b border-gray-300">
                <th className="py-2 font-bold text-gray-800 w-16"></th>
                <th className="py-2 font-bold text-gray-800">Report Type</th>
                <th className="py-2 font-bold text-gray-800 w-[400px]">Search Name Override</th>
              </tr>
            </thead>
            <tbody>
              {data.reportTypes.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors"
                >
                  <td className="py-2.5 text-center align-middle">
                    <Switch
                      aria-label={`Show ${t.name} report type in search`}
                      checked={t.visible}
                      disabled={isPending}
                      onCheckedChange={(checked) =>
                        handleVisibilityToggle("reports", checked, t.id)
                      }
                    />
                  </td>
                  <td className="py-2.5 text-gray-800 font-medium">{t.name}</td>
                  <td className="py-2.5">
                    <div className="flex w-full items-center space-x-2">
                      <input
                        type="text"
                        className="flex-1 rounded border border-gray-300 bg-white px-3 py-1 text-[13px] text-gray-700 placeholder-gray-400 focus:outline-none focus:border-blue-500"
                        placeholder={t.name}
                        value={overrideInputs[t.id] ?? ""}
                        onChange={(e) =>
                          setOverrideInputs((prev) => ({ ...prev, [t.id]: e.target.value }))
                        }
                        disabled={isPending}
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSaveOverride(t.id)}
                        disabled={isPending}
                      >
                        Save
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
