"use client"

import { Edit, Plus, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import type { ReactNode } from "react"
import { useTransition } from "react"
import { deleteInitiativeAction } from "@/lib/initiatives/actions"
import {
  ActionRail,
  ActionRailGroup,
  RailIconLink,
  RailTooltipButton,
} from "@/components/interactions/action-rail"
import { EntityEngagementRailActions } from "@/components/interactions/entity-engagement-rail-actions"
import type { InitiativeDetailDto } from "@/lib/initiatives/types"

function RailDeleteButton({
  initiativeId,
  initiativeName,
}: {
  initiativeId: number
  initiativeName: string
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <RailTooltipButton
      label="Delete this initiative"
      disabled={pending}
      className="atlas-action-rail-button text-destructive hover:text-destructive"
      onClick={() => {
        const label = initiativeName.trim() || `initiative ${initiativeId}`
        if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return
        startTransition(() => {
          void (async () => {
            const result = await deleteInitiativeAction(initiativeId)
            if (!result?.error) {
              router.push("/initiatives")
              router.refresh()
            }
          })()
        })
      }}
    >
      <Trash2 className="size-5" />
      <span className="sr-only">Delete initiative</span>
    </RailTooltipButton>
  )
}

export function InitiativeActionRail({
  data,
  canCreateInitiative,
  profilePanel,
}: {
  data: InitiativeDetailDto
  canCreateInitiative: boolean
  /** Initiatives have no ProfileApiService scope; omit to match Razor (no analytics sheet). */
  profilePanel?: ReactNode
}) {
  const router = useRouter()
  const shareUrl = `/initiatives?id=${data.id}`
  const hasAdminActions =
    canCreateInitiative || data.canEditInitiative || data.canDeleteInitiative

  return (
    <ActionRail label="Initiative actions">
      <ActionRailGroup>
        <EntityEngagementRailActions
          entityType="initiative"
          entityId={data.id}
          entityName={data.name}
          entityUrl={shareUrl}
          profileLabel="initiative profile"
          profilePanel={profilePanel}
          isStarred={data.isStarred}
          starCount={data.starCount}
          features={data.features ?? undefined}
        />
      </ActionRailGroup>

      {hasAdminActions ? (
        <ActionRailGroup separated>
          {canCreateInitiative ? (
            <RailIconLink href="/initiatives/new" label="Create new initiative">
              <Plus className="size-5" />
              <span className="sr-only">Create initiative</span>
            </RailIconLink>
          ) : null}
          {data.canEditInitiative ? (
            <RailTooltipButton
              label="Edit this initiative"
              className="atlas-action-rail-button"
              onClick={() => router.push(`/initiatives/edit?id=${data.id}`)}
            >
              <Edit className="size-5" />
              <span className="sr-only">Edit initiative</span>
            </RailTooltipButton>
          ) : null}
          {data.canDeleteInitiative ? (
            <RailDeleteButton initiativeId={data.id} initiativeName={data.name} />
          ) : null}
        </ActionRailGroup>
      ) : null}
    </ActionRail>
  )
}