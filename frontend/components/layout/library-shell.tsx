import Link from "next/link"
import type { ReactNode } from "react"
import { Suspense } from "react"
import { HomeFooter } from "@/components/home/home-footer"
import { HomeNavbarClient } from "@/components/home/home-navbar-client"
import { HomeSearchClient } from "@/components/home/home-search-client"
import { BrandLogo } from "@/components/layout/brand-logo"
import { SiteMessageBanner } from "@/components/layout/site-message-banner"
import { getCurrentUser, hasPermission } from "@/lib/auth"
import { getBranding } from "@/lib/branding/api"
import { siteSectionLinks } from "@/lib/site-nav"
import { getSettingsAccess, hasAnySettingsAccess } from "@/lib/settings/nav"

type LibraryShellProps = {
  displayName: string
  isSignedIn: boolean
  isAdministrator: boolean
  adminEnabled: boolean
  currentUserId?: string | null
  searchPlaceholder?: string
  children: ReactNode
}

type NavbarProps = Pick<
  LibraryShellProps,
  "displayName" | "isSignedIn" | "isAdministrator" | "adminEnabled" | "currentUserId"
>

async function LibraryNavbarWithSession(props: NavbarProps) {
  const user = props.isSignedIn ? await getCurrentUser() : null
  const navbarUserId = props.currentUserId ?? user?.userId ?? null

  return (
    <HomeNavbarClient
      {...props}
      currentUserId={navbarUserId}
      showSiteSettings={hasAnySettingsAccess(getSettingsAccess(user))}
      showAnalytics={!!user && hasPermission(user, "View Site Analytics")}
      showTasks={props.isSignedIn}
    />
  )
}

export async function LibraryShell({
  displayName,
  isSignedIn,
  isAdministrator,
  adminEnabled,
  currentUserId,
  searchPlaceholder = "type to search..",
  children,
}: LibraryShellProps) {
  const branding = await getBranding()
  const navbarProps: NavbarProps = {
    displayName,
    isSignedIn,
    isAdministrator,
    adminEnabled,
    currentUserId,
  }
  return (
    <div className="atlas-home-surface flex min-h-screen flex-col overflow-x-clip bg-white font-sans">
      <Suspense fallback={null}>
        <SiteMessageBanner messages={branding.messages} bannerText={branding.bannerText} />
      </Suspense>
      <header className="sticky top-0 z-20 h-16 border-b border-border bg-white/60 backdrop-blur-md">
        <div className="container mx-auto flex h-16 items-center gap-3 px-4">
          <Link href="/" className="group flex shrink-0 items-center">
            <BrandLogo
              src={branding.logo}
              showWordmarkClassName="atlas-brand-lockup m-0 scroll-m-20 text-2xl font-medium text-slate-700 transition-colors hover:text-slate-900 max-lg:hidden"
            />
          </Link>

          <nav
            aria-label="Library sections"
            className="hidden items-center rounded-full border border-border bg-white/80 p-0.5 lg:flex"
          >
            {siteSectionLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex min-w-0 items-center gap-2">
            <HomeSearchClient placeholder={searchPlaceholder} />
            <Suspense
              fallback={
                <HomeNavbarClient {...navbarProps} currentUserId={currentUserId ?? null} />
              }
            >
              <LibraryNavbarWithSession {...navbarProps} />
            </Suspense>
          </div>
        </div>
      </header>

      <main className="container mx-auto w-full min-w-0 flex-1 py-4">{children}</main>

      <HomeFooter logoSrc={branding.logo} />
    </div>
  )
}
