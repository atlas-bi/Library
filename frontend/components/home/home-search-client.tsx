"use client"

import { useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"

export function HomeSearchClient({ placeholder = "type to search.." }: { placeholder?: string }) {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState("")
  const [shortcutLabel, setShortcutLabel] = useState("Ctrl K")

  useEffect(() => {
    const platform = navigator.platform || ""
    const apple = /Mac|iPhone|iPad/.test(platform)
    setShortcutLabel(apple ? "⌘K" : "Ctrl K")

    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  useEffect(() => {
    const trimmed = query.trim()
    if (trimmed.length === 0) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      router.push(`/search?q=${encodeURIComponent(trimmed)}`)
    }, 250)

    return () => window.clearTimeout(timeoutId)
  }, [query, router])

  return (
    <form action="/search" method="get" className="relative w-36 min-w-0 sm:w-52">
      <input
        ref={inputRef}
        type="text"
        name="q"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        maxLength={80}
        aria-keyshortcuts="Control+K Meta+K"
        className="inline-flex h-9 w-full items-center rounded-md border border-input bg-white/80 px-3 py-2 pr-14 text-sm font-normal text-slate-700 shadow-none outline-none transition-colors placeholder:font-normal placeholder:text-slate-400 hover:bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      />
      <kbd className="pointer-events-none absolute top-1/2 right-1.5 hidden -translate-y-1/2 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 sm:inline">
        {shortcutLabel}
      </kbd>
    </form>
  )
}
