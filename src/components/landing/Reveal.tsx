'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'

/** Fades + lifts its children in once they scroll into view. Respects reduced motion via globals.css. */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return setSeen(true)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect() } }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${seen ? 'reveal-in' : ''} ${className}`}>
      {children}
    </div>
  )
}

/** Counts a number up from 0 when scrolled into view. `value` like "50 lakh+" keeps its suffix. */
export function CountUp({ value }: { value: string }) {
  const [n, setN] = useState<number | null>(null) // null = show the real value (SSR, reduced motion, not yet scrolled to)
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const m = value.match(/^(\d+)(.*)$/)
    const el = ref.current
    if (!m || !el || typeof IntersectionObserver === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = Number(m[1])
    if (target === 0) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (t: number) => {
        const p = Math.min((t - t0) / 1100, 1)
        setN(p < 1 ? Math.round(target * (1 - Math.pow(1 - p, 3))) : null)
        if (p < 1) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }, { threshold: 0.3 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [value])
  const m = value.match(/^(\d+)(.*)$/)
  return <span ref={ref}>{n === null || !m ? value : `${n}${m[2]}`}</span>
}
