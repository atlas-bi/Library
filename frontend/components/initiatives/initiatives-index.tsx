"use client"

import { MessageSquare, Share, Star } from "lucide-react"
import Link from "next/link"
import { useState, useTransition } from "react"
import { EntityFeedbackDialog } from "@/components/interactions/entity-feedback-dialog"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { SnippetMediaCard } from "@/components/snippets/snippet-media-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toggleStarAction } from "@/lib/initiatives/actions"
import type { InitiativesListResponseDto } from "@/lib/initiatives/types"
import { ShareModal } from "./share-modal"

interface InitiativesIndexProps {
  data: InitiativesListResponseDto
  canCreateInitiative: boolean
}

export function InitiativesIndex({ data, canCreateInitiative }: InitiativesIndexProps) {
  const [starredMap, setStarredMap] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {}
    data.items.forEach((i) => {
      initial[i.id] = i.isStarred ?? false
    })
    return initial
  })

  const [countMap, setCountMap] = useState<Record<number, number>>(() => {
    const initial: Record<number, number> = {}
    data.items.forEach((i) => {
      initial[i.id] = i.starCount ?? 0
    })
    return initial
  })

  const [isPending, startTransition] = useTransition()

  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [shareInitiative, setShareInitiative] = useState<{ id: number; name: string } | null>(null)

  const toggleStar = (id: number) => {
    const prevStarred = starredMap[id]
    const prevCount = countMap[id]

    setStarredMap((prev) => ({ ...prev, [id]: !prevStarred }))
    setCountMap((prev) => ({ ...prev, [id]: prevStarred ? Math.max(0, prevCount - 1) : prevCount + 1 }))

    startTransition(() => {
      void (async () => {
        const result = await toggleStarAction(id)
        if (result.error) {
          setStarredMap((prev) => ({ ...prev, [id]: prevStarred }))
          setCountMap((prev) => ({ ...prev, [id]: prevCount }))
          alert(`Error updating star: ${result.error}`)
        } else if (result.data) {
          const d = result.data
          setStarredMap((prev) => ({ ...prev, [id]: d.isStarred }))
          setCountMap((prev) => ({ ...prev, [id]: d.count }))
        }
      })()
    })
  }

  const openShareModal = (id: number, name: string) => {
    setShareInitiative({ id, name })
    setShareModalOpen(true)
  }

  return (
    <div className="mx-auto px-4 py-8">
      <PageBreadcrumb items={[{ label: "Initiatives" }]} />

      <h1 className="mb-6 font-serif text-[3rem] font-bold leading-tight text-[#363636]">
        Initiatives
      </h1>

      {canCreateInitiative && (
        <div className="mb-6">
          <Button asChild>
            <Link href="/initiatives/new">
              <span className="mr-2 text-base font-bold leading-none">+</span>
              <span>Create an Initiative</span>
            </Link>
          </Button>
        </div>
      )}

      {data.items.length === 0 ? (
        <Card className="rounded-[4px] shadow-[0_2px_3px_rgba(10,10,10,0.1),0_0_0_1px_rgba(10,10,10,0.1)]">
          <CardContent className="py-10 text-center text-sm text-gray-500">
            No initiatives found.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {data.items.map((item) => {
            const isStarred = starredMap[item.id]
            const starCountDisplay = countMap[item.id]

            return (
              <SnippetMediaCard
                key={item.id}
                title={item.name}
                href={`/initiatives?id=${item.id}`}
                tags={["initiative"]}
                showCertified
                imageSrc="/img/report_placeholder_128x128.png"
                imageAlt={`${item.name} thumbnail`}
                excerpt={
                  item.description ? (
                    <>
                      {item.description.substring(0, 160)}...{" "}
                      <span className="text-[var(--atlas-home-link)]">read more</span>
                    </>
                  ) : (
                    <span className="text-[var(--atlas-home-link)]">Open to view details</span>
                  )
                }
                footer={
                <div className="flex items-stretch">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => toggleStar(item.id)}
                    className={`flex flex-1 items-center justify-center gap-2 border-r border-[#dbdbdb] px-4 py-3 text-[1rem] hover:bg-[#f5f5f5] ${isStarred ? "text-[#363636]" : "text-[#4a4a4a]"}`}
                  >
                    <Star className={`h-4 w-4 ${isStarred ? "fill-[#ffdd57] text-[#ffdd57]" : ""}`} />
                    <span>{isStarred ? "Starred" : "Star"}</span>
                    <span className="inline-flex h-[2em] items-center rounded-full bg-[#f5f5f5] px-3 text-[0.75rem] leading-none text-[#4a4a4a]">
                      {starCountDisplay}
                    </span>
                  </button>
                  {data.features?.sharingEnabled !== false && (
                    <button
                      type="button"
                      onClick={() => openShareModal(item.id, item.name)}
                      className={`flex flex-1 items-center justify-center px-4 py-3 text-[#7a7a7a] hover:bg-[#f5f5f5] ${data.features?.feedbackEnabled ? 'border-r border-[#dbdbdb]' : ''}`}
                    >
                      <Share className="h-4 w-4" />
                    </button>
                  )}
                  {data.features?.feedbackEnabled && (
                    <div className="flex flex-1 items-stretch">
                      <EntityFeedbackDialog
                        entityName={item.name}
                        entityUrl={`/initiatives?id=${item.id}`}
                        variant="footer"
                        showTooltip={false}
                        trigger={
                          <button
                            type="button"
                            className="flex h-full w-full flex-1 items-center justify-center px-4 py-3 text-[#7a7a7a] hover:bg-[#f5f5f5]"
                            title="Provide Feedback"
                          >
                            <MessageSquare className="h-4 w-4" />
                            <span className="sr-only">Provide Feedback</span>
                          </button>
                        }
                      />
                    </div>
                  )}
                </div>
                }
              />
            )
          })}
        </div>
      )}

      {shareInitiative && (
        <ShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          initiativeId={shareInitiative.id}
          initiativeName={shareInitiative.name}
        />
      )}
    </div>
  )
}
