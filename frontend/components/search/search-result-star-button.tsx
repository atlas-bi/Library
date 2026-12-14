"use client"

import { StarToggleButton } from "@/components/interactions/star-toggle-button"
import type { InteractionEntityType } from "@/lib/interactions/types"

const SEARCH_TYPE_TO_ENTITY: Record<string, InteractionEntityType> = {
  users: "user",
  groups: "group",
  reports: "report",
  collections: "collection",
  terms: "term",
  initiatives: "initiative",
}

export function SearchResultStarButton({
  resultType,
  atlasId,
  initialStarred,
  initialCount = 0,
}: {
  resultType: string
  atlasId: number
  initialStarred: boolean
  initialCount?: number
}) {
  const type = SEARCH_TYPE_TO_ENTITY[resultType]
  if (!type) return null

  return (
    <StarToggleButton
      type={type}
      id={atlasId}
      initialStarred={initialStarred}
      initialCount={initialCount}
      iconOnly
    />
  )
}
