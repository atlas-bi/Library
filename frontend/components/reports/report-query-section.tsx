"use client"

import Link from "next/link"
import { useState } from "react"
import type { ReportDetail, ReportQueryItem } from "@/lib/reports/types"

const SQL_KEYWORDS =
  /\b(SELECT|FROM|WHERE|AND|OR|JOIN|LEFT|RIGHT|INNER|OUTER|ON|GROUP|BY|ORDER|HAVING|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|AS|DISTINCT|CASE|WHEN|THEN|ELSE|END|NULL|NOT|IN|EXISTS|BETWEEN|LIKE|UNION|ALL|LIMIT|OFFSET|WITH|ASC|DESC|COUNT|SUM|AVG|MIN|MAX)\b/gi

function queryText(query: ReportQueryItem): string {
  return query.query?.trim() || query.source?.trim() || ""
}

function highlightSql(line: string) {
  const parts: Array<{ text: string; keyword: boolean }> = []
  let lastIndex = 0
  SQL_KEYWORDS.lastIndex = 0
  let match = SQL_KEYWORDS.exec(line)
  while (match) {
    if (match.index > lastIndex) {
      parts.push({ text: line.slice(lastIndex, match.index), keyword: false })
    }
    parts.push({ text: match[0], keyword: true })
    lastIndex = match.index + match[0].length
    match = SQL_KEYWORDS.exec(line)
  }
  if (lastIndex < line.length) {
    parts.push({ text: line.slice(lastIndex), keyword: false })
  }
  if (parts.length === 0) {
    parts.push({ text: line.length > 0 ? line : " ", keyword: false })
  }
  return parts
}

async function copyQueryText(text: string): Promise<"ok" | "empty" | "error"> {
  if (!text) return "empty"
  try {
    await navigator.clipboard.writeText(text)
    return "ok"
  } catch {
    return "error"
  }
}

function QueryCode({ text }: { text: string }) {
  const lines = text.split("\n")

  return (
    <div className="overflow-x-auto rounded-md bg-muted/40 text-xs text-foreground">
      <ol aria-label="Query lines" className="py-2">
        {lines.map((line, index) => (
          <li key={`${index}-${line}`} className="grid grid-cols-[2.5rem_minmax(0,1fr)]">
            <span
              aria-hidden
              className="select-none border-r border-border px-2 text-right font-mono text-muted-foreground"
            >
              {index + 1}
            </span>
            <code className="px-3 font-mono whitespace-pre">
              {highlightSql(line).map((part, partIndex) =>
                part.keyword ? (
                  <span key={`${partIndex}-${part.text}`} className="font-semibold text-[#3273dc]">
                    {part.text}
                  </span>
                ) : (
                  <span key={`${partIndex}-${part.text}`}>{part.text}</span>
                ),
              )}
            </code>
          </li>
        ))}
      </ol>
    </div>
  )
}

function CopyQueryButton({ text }: { text: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle")

  return (
    <button
      type="button"
      className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted/40"
      onClick={() => {
        void (async () => {
          const result = await copyQueryText(text)
          if (result === "ok") {
            setStatus("copied")
            window.setTimeout(() => setStatus("idle"), 1600)
            return
          }
          if (result === "error") {
            setStatus("error")
            window.setTimeout(() => setStatus("idle"), 2000)
          }
        })()
      }}
    >
      {status === "copied" ? "Copied" : status === "error" ? "Copy failed" : "Copy Query"}
    </button>
  )
}

function PrimaryQueryBlock({
  query,
  index,
}: {
  query: ReportQueryItem
  index: number
}) {
  const text = queryText(query)

  return (
    <div className="space-y-3 rounded-md border border-border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">
          Query #{index + 1} | {query.name ?? `Query ${query.id}`}
        </h3>
        {text ? <CopyQueryButton text={text} /> : null}
      </div>
      {query.language ? <div className="text-sm text-muted-foreground">Language: {query.language}</div> : null}
      {query.sourceServer ? <div className="text-sm text-muted-foreground">Server: {query.sourceServer}</div> : null}
      {text ? <QueryCode text={text} /> : null}
    </div>
  )
}

function ComponentQueryBlock({ query }: { query: ReportQueryItem }) {
  const text = queryText(query)
  const reportId = query.reportObjectId ?? query.id
  const titleSuffix =
    query.epicMasterFile || query.epicRecordId != null
      ? ` (${[query.epicMasterFile, query.epicRecordId].filter(Boolean).join(" ")})`
      : ""

  return (
    <div className="space-y-3 rounded-md border border-border bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">
          <Link href={`/reports?id=${reportId}`} className="text-link hover:underline">
            {query.name ?? `Query ${query.id}`}
            {titleSuffix}
          </Link>
        </h3>
        {text ? <CopyQueryButton text={text} /> : null}
      </div>
      {query.description?.trim() ? <p className="text-sm text-muted-foreground">{query.description}</p> : null}
      {text ? <QueryCode text={text} /> : null}
    </div>
  )
}

export function ReportQuerySection({ report }: { report: ReportDetail }) {
  const queries = report.queries ?? []
  const componentQueries = report.componentQueries ?? []
  if (queries.length + componentQueries.length === 0) return null

  return (
    <section id="query" className="space-y-4 scroll-mt-24">
      <h2 className="text-2xl font-semibold text-foreground">Query</h2>
      <div className="space-y-4">
        {queries.map((query, index) => (
          <PrimaryQueryBlock key={query.id} query={query} index={index} />
        ))}
        {componentQueries.map((query) => (
          <ComponentQueryBlock key={`component-${query.id}-${query.reportObjectId ?? 0}`} query={query} />
        ))}
      </div>
    </section>
  )
}
