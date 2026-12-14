import Link from 'next/link'

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group">
      <span className="relative w-9 h-9 flex-shrink-0">
        <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <rect width="64" height="64" rx="18" className={light ? "fill-white/15" : "fill-forest"} />
          <circle cx="20" cy="22" r="5.5" className="fill-amber" />
          <circle cx="44" cy="42" r="5.5" className="fill-amber" />
          <path d="M20 28 C20 36, 44 28, 44 36" className="stroke-amber" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="20" cy="22" r="2.2" className={light ? "fill-forest" : "fill-paper"} />
          <circle cx="44" cy="42" r="2.2" className={light ? "fill-forest" : "fill-paper"} />
        </svg>
      </span>
      <span className={`font-serif text-[26px] tracking-tight leading-none ${light ? 'text-paper' : 'text-forest'}`}>
        Waka
      </span>
    </Link>
  )
}
