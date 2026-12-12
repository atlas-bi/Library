"use client"

import { type ReactNode, useEffect, useRef } from "react"

interface Props {
  defaultTab: string
  children: ReactNode
}

function resolveTabId(
  rawTabId: string,
  defaultTab: string,
  validIds: Set<string>,
): string | null {
  if (rawTabId && validIds.has(rawTabId)) return rawTabId
  if (defaultTab && validIds.has(defaultTab)) return defaultTab
  return validIds.values().next().value ?? null
}

export function SettingsTabController({ defaultTab, children }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)

  function activateTab(rawTabId: string) {
    const container = containerRef.current
    if (!container) return

    const panels = Array.from(container.querySelectorAll<HTMLElement>(".panel-tab-data"))
    const validIds = new Set(panels.map((panel) => panel.id).filter(Boolean))
    const tabId = resolveTabId(rawTabId, defaultTab, validIds)
    if (!tabId) return

    panels.forEach((panel) => {
      const isActive = panel.id === tabId
      panel.classList.toggle("hidden", !isActive)
      panel.classList.toggle("block", isActive)
    })

    // Update nav active state
    document.querySelectorAll(".panel-tab").forEach((a) => {
      const link = a as HTMLAnchorElement
      const isActive = link.hash === `#${tabId}`
      const iconSpan = link.querySelector("span")

      if (isActive) {
        link.classList.add("text-brand-700", "bg-brand-50")
        link.classList.remove("text-foreground", "hover:bg-muted")
        if (iconSpan) {
          iconSpan.classList.add("text-brand-700")
          iconSpan.classList.remove("text-muted-foreground")
        }
      } else {
        link.classList.remove("text-brand-700", "bg-brand-50")
        link.classList.add("text-foreground", "hover:bg-muted")
        if (iconSpan) {
          iconSpan.classList.remove("text-brand-700")
          iconSpan.classList.add("text-muted-foreground")
        }
      }
    })
  }

  useEffect(() => {
    // Read hash on mount — never pass unsanitized hash into CSS selectors
    const hash = window.location.hash.replace(/^#/, "")
    activateTab(hash || defaultTab)

    const handleHashChange = () => {
      const id = window.location.hash.replace(/^#/, "")
      activateTab(id || defaultTab)
    }

    window.addEventListener("hashchange", handleHashChange)

    // Intercept panel-tab link clicks
    const navLinks = document.querySelectorAll<HTMLAnchorElement>("a.panel-tab")
    const clickHandlers = Array.from(navLinks).map((link) => {
      const handler = (e: Event) => {
        e.preventDefault()
        const id = link.hash.replace(/^#/, "")
        window.history.pushState(null, "", `#${id}`)
        activateTab(id)
      }
      link.addEventListener("click", handler)
      return { link, handler }
    })

    return () => {
      window.removeEventListener("hashchange", handleHashChange)
      clickHandlers.forEach(({ link, handler }) => {
        link.removeEventListener("click", handler)
      })
    }
  }, [defaultTab])

  return <div ref={containerRef}>{children}</div>
}
