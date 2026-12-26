"use client"

import { Award, ImageIcon } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export const snippetCardClassName =
  "atlas-home-card atlas-snippet-card flex h-full flex-col overflow-hidden border border-transparent transition-colors hover:border-sky-400"

export function SnippetThumbnail({
  alt = "Preview",
  src,
  fallbackSrc,
}: {
  alt?: string
  src?: string
  fallbackSrc?: string
}) {
  if (!src) {
    return (
      <div
        className="flex size-32 shrink-0 items-center justify-center rounded-md border bg-muted/50"
        aria-hidden
      >
        <ImageIcon className="size-10 text-muted-foreground/60" />
        <span className="sr-only">{alt}</span>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt={alt}
      className="size-32 shrink-0 rounded-md border object-cover"
      onError={(event) => {
        const el = event.currentTarget
        if (!fallbackSrc || el.dataset.atlasThumbFallback === "1") return
        el.dataset.atlasThumbFallback = "1"
        el.src = fallbackSrc
      }}
    />
  )
}

export function SnippetCardTitle({
  title,
  href,
  showCertified,
}: {
  title: string
  href?: string
  showCertified?: boolean
}) {
  const slash = (
    <span className="shrink-0 text-[var(--atlas-home-muted)]" aria-hidden>
      /
    </span>
  )
  const certified = showCertified ? (
    <Award className="ml-1.5 inline size-4 text-info" aria-label="Certified" />
  ) : null

  if (href) {
    return (
      <Link
        href={href}
        className="atlas-home-card-title flex min-w-0 items-baseline gap-1 hover:underline"
      >
        {slash}
        <span className="min-w-0 truncate">{title}</span>
        {certified}
      </Link>
    )
  }

  return (
    <span className="atlas-home-card-title flex min-w-0 items-baseline gap-1">
      {slash}
      <span className="min-w-0 truncate">{title}</span>
      {certified}
    </span>
  )
}

export function SnippetMediaCard({
  title,
  href,
  tags,
  excerpt,
  footer,
  headerLeading,
  showCertified = false,
  imageSrc,
  imageFallbackSrc,
  imageAlt,
}: {
  title: string
  href?: string
  tags: string[]
  excerpt: ReactNode
  footer?: ReactNode
  headerLeading?: ReactNode
  showCertified?: boolean
  imageSrc?: string
  imageFallbackSrc?: string
  imageAlt?: string
}) {
  return (
    <article className={cn(snippetCardClassName)}>
      <header className="gap-2 border-b border-[var(--atlas-home-border-soft)] px-4 py-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {headerLeading}
            <div className="min-w-0 flex-1">
              <SnippetCardTitle title={title} href={href} showCertified={showCertified} />
            </div>
          </div>
          <div className="flex flex-wrap justify-end gap-1">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="text-xs uppercase tracking-wide">
                {tag}
              </Badge>
            ))}
          </div>
        </div>
      </header>
      <div className="flex-1 px-4 py-3">
        <div className="flex gap-4">
          <SnippetThumbnail src={imageSrc} fallbackSrc={imageFallbackSrc} alt={imageAlt ?? title} />
          <div className="min-w-0 flex-1 text-sm leading-relaxed text-[var(--atlas-home-text)]">
            {href ? (
              <Link href={href} className="block hover:text-[var(--atlas-home-text-strong)]">
                {excerpt}
              </Link>
            ) : (
              excerpt
            )}
          </div>
        </div>
      </div>
      {footer ? (
        <footer className="border-t border-[var(--atlas-home-border-soft)]">{footer}</footer>
      ) : null}
    </article>
  )
}
