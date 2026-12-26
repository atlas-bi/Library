"use client"

import { useEffect } from "react"

/** Adds `?id=` on the client so `/users#stars` keeps the hash while gaining a stable profile id. */
export function UserPageUrlSync({ userId }: { userId: number }) {
  useEffect(() => {
    if (!Number.isFinite(userId) || userId <= 0) return

    const url = new URL(window.location.href)
    if (url.searchParams.get("id")) return

    url.searchParams.set("id", String(userId))
    window.history.replaceState(null, "", url.toString())
  }, [userId])

  return null
}
