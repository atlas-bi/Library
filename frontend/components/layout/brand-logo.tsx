import { isSafeLogoSrc } from "@/lib/branding/css"

type BrandLogoProps = {
  src?: string | null
  showWordmarkClassName?: string
}

export function BrandLogo({ src, showWordmarkClassName }: BrandLogoProps) {
  const customSrc = isSafeLogoSrc(src) ? src : null

  if (customSrc) {
    return (
      <img
        src={customSrc}
        alt="site logo"
        className="h-10 w-auto max-w-[133px] shrink-0 object-contain"
      />
    )
  }

  return (
    <>
      <img src="/logo.svg" alt="Atlas logo" className="h-9 w-9 shrink-0" />
      <span className={showWordmarkClassName} aria-hidden="true">
        <span className="mx-2 text-slate-500 group-hover:text-sky-700">/</span>
        library
      </span>
    </>
  )
}
