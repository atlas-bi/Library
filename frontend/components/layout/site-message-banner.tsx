"use client"

import { useSearchParams } from "next/navigation"
import { MarkdownContent } from "@/components/content/markdown-content"
import type { SiteMessageDto } from "@/lib/settings/types"

type SiteMessageBannerProps = {
  messages: SiteMessageDto[]
  bannerText?: string | null
}

function messageText(message: SiteMessageDto | undefined): string | null {
  const text = message?.description?.trim()
  return text ? text : null
}

export function SiteMessageBanner({ messages, bannerText }: SiteMessageBannerProps) {
  const searchParams = useSearchParams()
  const msgId = searchParams.get("msg")

  const siteWide = messageText(messages.find((message) => message.value == null || message.value === ""))
  const urlMessage = msgId
    ? messageText(messages.find((message) => message.value === msgId))
    : null
  const configBanner = bannerText?.trim() ? bannerText.trim() : null

  if (!siteWide && !urlMessage && !configBanner) return null

  return (
    <div className="atlas-site-messages">
      {siteWide && (
        <div
          role="status"
          className="border-b border-sky-200 bg-sky-50 px-4 py-2 text-center text-sm text-sky-950"
        >
          <MarkdownContent content={siteWide} className="text-sky-950" />
        </div>
      )}
      {urlMessage && urlMessage !== siteWide && (
        <div
          role="status"
          className="border-b border-sky-200 bg-sky-50 px-4 py-2 text-center text-sm text-sky-950"
        >
          <MarkdownContent content={urlMessage} className="text-sky-950" />
        </div>
      )}
      {configBanner && (
        <div
          role="status"
          className="border-b border-indigo-200 bg-indigo-50 px-4 py-2 text-center text-sm text-indigo-950"
        >
          <MarkdownContent content={configBanner} className="text-indigo-950" />
        </div>
      )}
    </div>
  )
}
