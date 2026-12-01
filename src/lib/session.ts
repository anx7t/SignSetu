'use client'
import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/engine'

export type Setting = 'opd' | 'bank' | 'govt'
export type Session = { setting: Setting; lang: Lang }

const KEY = 'signsetu.session'
const DEFAULT: Session = { setting: 'opd', lang: 'en' }

// Setting + language chosen on the setup screen, remembered on this phone.
export function useSession() {
  const [session, set] = useState<Session>(DEFAULT)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try { const v = localStorage.getItem(KEY); if (v) set({ ...DEFAULT, ...JSON.parse(v) }) } catch {}
    setReady(true)
  }, [])
  const update = (patch: Partial<Session>) =>
    set((prev) => {
      const next = { ...prev, ...patch }
      try { localStorage.setItem(KEY, JSON.stringify(next)) } catch {}
      return next
    })
  return [session, update, ready] as const
}
