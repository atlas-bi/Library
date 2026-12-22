import { Skeleton } from "@/components/ui/skeleton"

export function PageLoadingSkeleton({
  label = "Loading page",
}: {
  label?: string
}) {
  return (
    <div
      className="atlas-home-surface flex min-h-screen flex-col bg-white"
      aria-busy="true"
      aria-label={label}
    >
      <div className="h-16 border-b border-border bg-white/60" />
      <div className="container mx-auto w-full flex-1 space-y-4 px-4 py-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-4 w-full max-w-xl" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </div>
  )
}
