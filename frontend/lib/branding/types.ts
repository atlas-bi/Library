import type { SiteMessageDto } from "@/lib/settings/types"

export type BrandingDto = {
  messages: SiteMessageDto[]
  bannerText: string | null
  globalCss: string | null
  logo: string | null
}

export const emptyBranding: BrandingDto = {
  messages: [],
  bannerText: null,
  globalCss: null,
  logo: null,
}
