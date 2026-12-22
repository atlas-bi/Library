"use client"

import { ThumbsUp } from "lucide-react"
import type { ReactNode } from "react"
import { FeedbackForm } from "@/components/interactions/feedback-form"
import { InteractionTooltip } from "@/components/interactions/interaction-tooltip"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

export function EntityFeedbackDialog({
  entityName,
  entityUrl,
  variant = "default",
  trigger: customTrigger,
  showTooltip = true,
}: {
  entityName: string
  entityUrl: string
  variant?: "default" | "footer"
  /** Optional custom trigger; defaults to thumbs-up rail/footer buttons. */
  trigger?: ReactNode
  showTooltip?: boolean
}) {
  const tooltipPlacement = variant === "footer" ? "footer" : "rail"
  const trigger =
    customTrigger ??
    (variant === "footer" ? (
      <button
        type="button"
        className="inline-flex cursor-pointer items-center text-muted-foreground hover:text-brand-800"
      >
        <ThumbsUp className="h-4 w-4" strokeWidth={1.8} />
        <span className="sr-only">Share feedback</span>
      </button>
    ) : (
      <Button type="button" variant="ghost" size="icon" className="atlas-action-rail-button">
        <ThumbsUp className="size-5" />
        <span className="sr-only">Share feedback</span>
      </Button>
    ))

  const triggerNode = <DialogTrigger asChild>{trigger}</DialogTrigger>

  return (
    <Dialog>
      {showTooltip ? (
        <InteractionTooltip label="Share feedback" placement={tooltipPlacement}>
          {triggerNode}
        </InteractionTooltip>
      ) : (
        triggerNode
      )}
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Share feedback</DialogTitle>
        </DialogHeader>
        <FeedbackForm entityName={entityName} entityUrl={entityUrl} />
      </DialogContent>
    </Dialog>
  )
}
