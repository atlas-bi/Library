import { getServerApiBase } from "@/lib/api-base"
import { buildServerAuthorizedHeaders } from "@/lib/server-api-auth"

export type SiteInfo = {
  orgName: string
  footerSubtitle: string | null
  version: string | null
}

function envFallback(): SiteInfo {
  return {
    orgName: process.env.ATLAS_ORG_NAME?.trim() || "Atlas Library",
    footerSubtitle: process.env.ATLAS_FOOTER_SUBTITLE?.trim() || null,
    version: process.env.ATLAS_APP_VERSION?.trim() || null,
  }
}

export async function getSiteInfo(): Promise<SiteInfo> {
  const fallback = envFallback()
  const apiBase = getServerApiBase()
  if (!apiBase) return fallback

  try {
    const auth = await buildServerAuthorizedHeaders()
    if (!auth.ok) return fallback

    const response = await fetch(`${apiBase}/api/site-info`, {
      headers: auth.headers,
      cache: "no-store",
    })
    if (!response.ok) return fallback

    const data = (await response.json()) as {
      orgName?: string | null
      footerSubtitle?: string | null
      version?: string | null
    }

    return {
      orgName: data.orgName?.trim() || fallback.orgName,
      footerSubtitle: data.footerSubtitle?.trim() || fallback.footerSubtitle,
      version: data.version?.trim() || fallback.version,
    }
  } catch {
    return fallback
  }
}
