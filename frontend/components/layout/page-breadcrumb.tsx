import Link from "next/link"

export type BreadcrumbItem = {
  label: string
  href?: string
}

export function PageBreadcrumb({ items }: { items: BreadcrumbItem[] }) {
  const crumbs: BreadcrumbItem[] = [{ label: "Home", href: "/" }, ...items]

  return (
    <nav aria-label="Breadcrumb" className="mb-4 text-sm text-[var(--atlas-home-muted)]">
      <ol className="flex flex-wrap items-center">
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1
          return (
            <li key={`${crumb.label}-${index}`} className="flex items-center">
              {index > 0 ? (
                <span className="mx-2" aria-hidden="true">
                  /
                </span>
              ) : null}
              {crumb.href && !isLast ? (
                <Link href={crumb.href} className="text-[var(--atlas-home-link)] hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span>{crumb.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
