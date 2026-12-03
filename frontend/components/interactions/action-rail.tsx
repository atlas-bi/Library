"use client"

import Link from "next/link"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"

export function ActionRail({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <TooltipProvider>
      <aside
        aria-label={label}
        className={
          className ??
          "atlas-action-rail sticky z-10 h-fit w-full max-w-full shrink-0 self-start justify-self-start xl:w-[var(--atlas-action-rail-width)]"
        }
      >
        <span className="atlas-action-rail-label">{label}</span>
        <div className="atlas-action-rail-toolbar flex w-full flex-row flex-wrap items-center justify-start gap-1 xl:flex-col xl:items-center">
          {children}
        </div>
      </aside>
    </TooltipProvider>
  )
}

export function ActionRailGroup({
  children,
  separated = false,
}: {
  children: ReactNode
  separated?: boolean
}) {
  return (
    <div
      className={
        separated
          ? "atlas-action-rail-group atlas-action-rail-group-separated flex w-auto flex-row flex-wrap items-center gap-1 max-xl:border-t-0 max-xl:border-l max-xl:border-[var(--atlas-home-border-soft)] max-xl:pl-2 max-xl:ml-0.5 xl:w-full xl:flex-col xl:border-l-0 xl:items-center xl:pt-2"
          : "atlas-action-rail-group flex w-auto flex-row flex-wrap items-center gap-1 xl:w-full xl:flex-col xl:items-center"
      }
    >
      {children}
    </div>
  )
}

export function RailIconLink({
  href,
  label,
  children,
  className,
}: {
  href: string
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant="ghost"
          size="icon"
          className={className ?? "atlas-action-rail-button"}
        >
          <Link href={href}>{children}</Link>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

export function RailExternalLink({
  href,
  label,
  children,
  className,
}: {
  href: string
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          asChild
          variant="ghost"
          size="icon"
          className={className ?? "atlas-action-rail-button"}
        >
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}

export function RailTooltipButton({
  label,
  children,
  disabled,
  onClick,
  className,
}: {
  label: string
  children: ReactNode
  disabled?: boolean
  onClick?: () => void
  className?: string
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={className ?? "atlas-action-rail-button"}
          disabled={disabled}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{label}</TooltipContent>
    </Tooltip>
  )
}
