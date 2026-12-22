import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/lib/api-base", () => ({
  getServerApiBase: vi.fn(() => "https://api.example.test"),
}))

vi.mock("@/lib/server-api-auth", () => ({
  buildServerAuthorizedHeaders: vi.fn(async () => ({
    ok: true,
    headers: { Authorization: "Bearer test-token" },
  })),
}))

import { getServerApiBase } from "@/lib/api-base"
import { buildServerAuthorizedHeaders } from "@/lib/server-api-auth"
import { getSiteInfo } from "./site-info"

describe("getSiteInfo", () => {
  const originalOrg = process.env.ATLAS_ORG_NAME
  const originalSubtitle = process.env.ATLAS_FOOTER_SUBTITLE
  const originalVersion = process.env.ATLAS_APP_VERSION

  beforeEach(() => {
    vi.clearAllMocks()
    vi.stubGlobal("fetch", vi.fn())
    delete process.env.ATLAS_ORG_NAME
    delete process.env.ATLAS_FOOTER_SUBTITLE
    delete process.env.ATLAS_APP_VERSION
    vi.mocked(getServerApiBase).mockReturnValue("https://api.example.test")
    vi.mocked(buildServerAuthorizedHeaders).mockResolvedValue({
      ok: true,
      headers: { Authorization: "Bearer test-token" },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    if (originalOrg === undefined) delete process.env.ATLAS_ORG_NAME
    else process.env.ATLAS_ORG_NAME = originalOrg
    if (originalSubtitle === undefined) delete process.env.ATLAS_FOOTER_SUBTITLE
    else process.env.ATLAS_FOOTER_SUBTITLE = originalSubtitle
    if (originalVersion === undefined) delete process.env.ATLAS_APP_VERSION
    else process.env.ATLAS_APP_VERSION = originalVersion
  })

  it("reads org, subtitle, and version from the backend", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(
        JSON.stringify({
          orgName: "Example Healthcare",
          footerSubtitle: "Atlas was created by the Riverside Healthcare Analytics team.",
          version: "3.15.2",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    )

    await expect(getSiteInfo()).resolves.toEqual({
      orgName: "Example Healthcare",
      footerSubtitle: "Atlas was created by the Riverside Healthcare Analytics team.",
      version: "3.15.2",
    })
    expect(fetch).toHaveBeenCalledWith(
      "https://api.example.test/api/site-info",
      expect.objectContaining({
        headers: { Authorization: "Bearer test-token" },
      }),
    )
  })

  it("falls back to safe defaults when the backend is unavailable", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response("missing", { status: 404 }))

    await expect(getSiteInfo()).resolves.toEqual({
      orgName: "Atlas Library",
      footerSubtitle: null,
      version: null,
    })
  })
})
