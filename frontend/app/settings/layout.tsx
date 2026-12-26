import type { Metadata } from "next"
import { redirect } from "next/navigation"
import type { ReactNode } from "react"
import { LibraryShell } from "@/components/layout/library-shell"
import { PageBreadcrumb } from "@/components/layout/page-breadcrumb"
import { SettingsTabController } from "@/components/settings/settings-tab-controller"
import { getCurrentUser, getToken } from "@/lib/auth"
import { getUserFriendlyErrorMessage } from "@/lib/errors"
import {
  getDefaultSettingsTab,
  getSettingsAccess,
  getSettingsNavItems,
  hasAnySettingsAccess,
} from "@/lib/settings/nav"

export const metadata: Metadata = {
  title: "Settings",
  description: "Admin settings for Atlas Library.",
}

export default async function SettingsLayout({ children }: { children: ReactNode }) {
  const token = await getToken()
  if (!token) redirect("/auth/login")

  const user = await getCurrentUser()
  const access = getSettingsAccess(user)
  const navItems = getSettingsNavItems(access)
  const defaultTab = getDefaultSettingsTab(navItems)
  const canViewSettings = hasAnySettingsAccess(access)

  return (
    <LibraryShell
      displayName={user?.fullname?.trim() || user?.username?.trim() || "Guest"}
      isSignedIn={Boolean(user)}
      isAdministrator={user?.roles?.includes("Administrator") ?? false}
      adminEnabled={user?.adminEnabled ?? false}
    >
      <div className="mx-auto w-full py-8">
        <PageBreadcrumb items={[{ label: "Settings" }]} />

        <h1 className="text-[40px] font-bold font-serif text-[#363636] mb-6 tracking-tight leading-tight">
          Settings
        </h1>

        {!canViewSettings ? (
          <div className="bg-white rounded-[6px] shadow-[0_0.5em_1em_-0.125em_rgba(10,10,10,0.1),0_0_0_1px_rgba(10,10,10,0.02)] p-8">
            <p className="text-sm text-muted-foreground">
              {getUserFriendlyErrorMessage("forbidden")}
            </p>
          </div>
        ) : (
          <div className="flex flex-col md:flex-row gap-[1.5rem] items-start">
            <div className="w-full md:w-[280px] shrink-0">
              <nav className="bg-white rounded-[6px] shadow-[0_0.5em_1em_-0.125em_rgba(10,10,10,0.1),0_0_0_1px_rgba(10,10,10,0.02)] overflow-hidden flex flex-col">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      className="panel-tab flex items-center border-b border-border px-4 py-[0.875rem] text-[15px] font-medium text-foreground transition-colors last:border-b-0 hover:bg-muted"
                    >
                      <span className="mr-3 inline-flex w-7 items-center justify-center text-muted-foreground">
                        <Icon className="size-[1.1em]" aria-hidden="true" />
                      </span>
                      {item.label}
                    </a>
                  )
                })}
              </nav>
            </div>

            <div className="flex-1 min-w-0 w-full">
              <div className="bg-white rounded-[6px] shadow-[0_0.5em_1em_-0.125em_rgba(10,10,10,0.1),0_0_0_1px_rgba(10,10,10,0.02)] p-8">
                <SettingsTabController defaultTab={defaultTab ?? ""}>{children}</SettingsTabController>
              </div>
            </div>
          </div>
        )}
      </div>
    </LibraryShell>
  )
}
