export function LogoMark({ className = 'size-9' }: { className?: string }) {
  // "Setu" = bridge: a saffron arch joining two pillars (sign side, voice side).
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill="#1B2A6B" />
      <path d="M8 27c3.5-9 20.5-9 24 0" fill="none" stroke="#F28C28" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M11 22v9M29 22v9" stroke="#FFF8EE" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M6 31h28" stroke="#10A39A" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`text-xl font-bold tracking-tight ${light ? 'text-cream' : 'text-navy'}`}>
        Sign<span className="text-teal">Setu</span>
      </span>
    </span>
  )
}

export const Tricolour = ({ className = 'h-1' }: { className?: string }) => <div className={`tricolour ${className}`} aria-hidden />
