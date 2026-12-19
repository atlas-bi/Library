import { cache } from "react"
import { getServerApiBase } from "@/lib/api-base"
import { getToken } from "@/lib/auth"
import { apiFetchJson } from "@/lib/http"
import { emptyBranding, type BrandingDto } from "./types"

export const getBranding = cache(async (): Promise<BrandingDto> => {
  const token = await getToken()
  if (!token) return emptyBranding

  const base = getServerApiBase()
  if (!base) return emptyBranding

  const result = await apiFetchJson<BrandingDto>(`${base}/api/branding`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  })

  if (!result.ok || !result.data) return emptyBranding

  return {
    messages: Array.isArray(result.data.messages) ? result.data.messages : [],
    bannerText: result.data.bannerText ?? null,
    globalCss: result.data.globalCss ?? null,
    logo: result.data.logo ?? null,
  }
})
