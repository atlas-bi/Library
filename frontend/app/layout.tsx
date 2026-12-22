import type { Metadata } from "next"
import { Suspense } from "react"
import "@fontsource/source-code-pro/400.css"
import { PageTracker } from "@/components/analytics/page-tracker"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { getBranding } from "@/lib/branding/api"
import { sanitizeGlobalCss } from "@/lib/branding/css"
import "./globals.css"

export const metadata: Metadata = {
  title: {
    template: "%s | Atlas BI Library",
    default: "Atlas BI Library",
  },
  description: "Atlas BI Library",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const branding = await getBranding()
  const globalCss = sanitizeGlobalCss(branding.globalCss)

  return (
    <html lang="en" className="light" style={{ colorScheme: "light" }} suppressHydrationWarning>
      <body className="antialiased font-sans">
        {globalCss ? (
          <style data-atlas-global-css="" dangerouslySetInnerHTML={{ __html: globalCss }} />
        ) : null}
        <ThemeProvider attribute="class" forcedTheme="light" enableSystem={false}>
          <TooltipProvider>{children}</TooltipProvider>
          <Suspense fallback={null}>
            <PageTracker />
          </Suspense>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
