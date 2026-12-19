"use client"

import { ChevronDown, Menu, UserRound } from "lucide-react"
import Link from "next/link"
import { useEffect, useMemo, useRef, useState } from "react"
import { siteSectionLinks, siteToolLinks } from "@/lib/site-nav"
import { userProfileHref, userSettingsHref, userStarsHref } from "@/lib/user-menu-links"

type HomeNavbarClientProps = {
  displayName: string
  isSignedIn: boolean
  isAdministrator: boolean
  adminEnabled: boolean
  currentUserId?: string | null
  showSiteSettings?: boolean
  showAnalytics?: boolean
  showTasks?: boolean
}

type MenuId = "user" | "mobile" | null

type DropdownItem = {
  label: string
  href: string
  dividerBefore?: boolean
}

function DropdownMenu({
  open,
  children,
  onMouseEnter,
  onMouseLeave,
}: {
  open: boolean
  children: React.ReactNode
  onMouseEnter?: () => void
  onMouseLeave?: () => void
}) {
  if (!open) return null

  return (
    <div
      role="menu"
      className="atlas-home-dropdown absolute top-full right-0 z-30 mt-0 min-w-52 py-2"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  )
}

function DropdownLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="atlas-home-dropdown-item block px-4 py-2 text-sm">
      {children}
    </Link>
  )
}

function currentReturnPath(): string {
  if (typeof window === "undefined") return "/"
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

function AuthPostForm({ action, children }: { action: string; children: React.ReactNode }) {
  return (
    <form
      method="post"
      action={action}
      onSubmit={(event) => {
        const input = event.currentTarget.elements.namedItem("returnTo")
        if (input instanceof HTMLInputElement) {
          input.value = currentReturnPath()
        }
      }}
    >
      <input type="hidden" name="returnTo" defaultValue="/" />
      {children}
    </form>
  )
}

function DropdownSubmit({
  children,
  className = "atlas-home-dropdown-item block w-full px-4 py-2 text-left text-sm",
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <button type="submit" className={className}>
      {children}
    </button>
  )
}

function DropdownItems({ items }: { items: DropdownItem[] }) {
  return items.map((item) => (
    <div key={item.href}>
      {item.dividerBefore ? <hr className="atlas-home-dropdown-divider my-1" /> : null}
      <DropdownLink href={item.href}>{item.label}</DropdownLink>
    </div>
  ))
}

function DropdownSection({ title, items }: { title: string; items: DropdownItem[] }) {
  return (
    <div>
      <p className="px-4 py-1.5 text-[0.65rem] font-semibold tracking-wide text-[var(--atlas-home-muted)] uppercase">
        {title}
      </p>
      <DropdownItems items={items} />
    </div>
  )
}

export function HomeNavbarClient({
  displayName,
  isSignedIn,
  isAdministrator,
  adminEnabled,
  currentUserId,
  showSiteSettings = false,
  showAnalytics = false,
  showTasks = isSignedIn,
}: HomeNavbarClientProps) {
  const [openMenu, setOpenMenu] = useState<MenuId>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const closeTimerRef = useRef<number | null>(null)
  const profileHref = userProfileHref(isSignedIn, currentUserId)
  const starsHref = userStarsHref(isSignedIn, currentUserId)
  const accountSettingsHref = userSettingsHref(isSignedIn)
  const userItems: DropdownItem[] = useMemo(
    () => [
      { label: "Your profile", href: profileHref },
      { label: "Your stars", href: starsHref },
      {
        label: "Settings",
        href: accountSettingsHref,
        dividerBefore: true,
      },
      ...siteToolLinks
        .filter((link) => {
          if (link.href === "/settings") return showSiteSettings
          if (link.href === "/analytics") return showAnalytics
          if (link.href === "/tasks") return showTasks
          return true
        })
        .map((link) => ({ label: link.label, href: link.href })),
    ],
    [accountSettingsHref, profileHref, showAnalytics, showSiteSettings, showTasks, starsHref],
  )

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpenMenu(null)
      }
    }

    document.addEventListener("mousedown", handleOutsideClick)
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick)
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current)
      }
    }
  }, [])

  const toggleMenu = (menu: Exclude<MenuId, null>) => {
    setOpenMenu((current) => (current === menu ? null : menu))
  }

  const openMenuOnHover = (menu: Exclude<MenuId, null>) => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = null
    }
    setOpenMenu(menu)
  }

  const scheduleCloseMenus = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current)
    }

    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null)
      closeTimerRef.current = null
    }, 120)
  }

  return (
    <div ref={containerRef} className="flex shrink-0 items-center gap-1 text-sm text-foreground">
      <div className="relative lg:hidden">
        <button
          type="button"
          aria-label="Site menu"
          aria-expanded={openMenu === "mobile"}
          className="atlas-home-navbar-link inline-flex cursor-pointer items-center px-2 py-2"
          onClick={() => toggleMenu("mobile")}
        >
          <Menu className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.8} />
        </button>
        <DropdownMenu open={openMenu === "mobile"}>
          <div className="max-h-[min(80vh,28rem)] overflow-y-auto">
            <div className="px-4 py-2 text-sm font-medium text-[var(--atlas-home-title)]">
              {displayName}
            </div>
            <DropdownSection title="Library" items={[...siteSectionLinks]} />
            <hr className="atlas-home-dropdown-divider my-1" />
            <DropdownSection title="Account" items={userItems} />
            {isAdministrator ? (
              <>
                <hr className="atlas-home-dropdown-divider my-1" />
                <AuthPostForm action="/auth/admin-mode">
                  <DropdownSubmit>Admin mode: {adminEnabled ? "On" : "Off"}</DropdownSubmit>
                </AuthPostForm>
              </>
            ) : null}
            <hr className="atlas-home-dropdown-divider my-1" />
            {isSignedIn ? (
              <AuthPostForm action="/auth/logout">
                <DropdownSubmit>Sign out</DropdownSubmit>
              </AuthPostForm>
            ) : (
              <DropdownLink href="/auth/login">Sign in</DropdownLink>
            )}
          </div>
        </DropdownMenu>
      </div>

      <div className="relative hidden lg:block">
        <button
          type="button"
          aria-label="User menu"
          className="atlas-home-navbar-link inline-flex cursor-pointer items-center gap-1 px-1.5 py-2 lg:px-2"
          onClick={() => toggleMenu("user")}
          onMouseEnter={() => openMenuOnHover("user")}
          onMouseLeave={scheduleCloseMenus}
        >
          <UserRound className="h-[1.1rem] w-[1.1rem]" strokeWidth={1.8} />
          <ChevronDown className="hidden h-3.5 w-3.5 lg:block" strokeWidth={1.8} />
        </button>
        <DropdownMenu
          open={openMenu === "user"}
          onMouseEnter={() => openMenuOnHover("user")}
          onMouseLeave={scheduleCloseMenus}
        >
          <div className="px-4 py-2 text-sm font-medium text-foreground">{displayName}</div>
          <DropdownItems items={userItems} />
          {isAdministrator ? (
            <>
              <hr className="atlas-home-dropdown-divider my-1" />
              <AuthPostForm action="/auth/admin-mode">
                <DropdownSubmit className="atlas-home-dropdown-item flex w-full items-center gap-2 px-4 py-2 text-left text-sm">
                  <span
                    className={`relative inline-flex h-5 w-9 items-center rounded-full ${
                      adminEnabled ? "bg-primary" : "bg-muted-foreground/40"
                    }`}
                  >
                    <span
                      className={`absolute h-4 w-4 rounded-full bg-white transition-transform ${
                        adminEnabled ? "translate-x-4" : "translate-x-0.5"
                      }`}
                    />
                  </span>
                  Admin
                </DropdownSubmit>
              </AuthPostForm>
            </>
          ) : null}
          <hr className="atlas-home-dropdown-divider my-1" />
          {isSignedIn ? (
            <AuthPostForm action="/auth/logout">
              <DropdownSubmit>Sign out</DropdownSubmit>
            </AuthPostForm>
          ) : (
            <DropdownLink href="/auth/login">Sign in</DropdownLink>
          )}
        </DropdownMenu>
      </div>

      {!isSignedIn ? (
        <Link
          href="/auth/login"
          className="hidden px-2 text-sm text-primary hover:underline lg:inline"
        >
          Sign in
        </Link>
      ) : null}
    </div>
  )
}
