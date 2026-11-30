'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronRight, Volume2, X } from 'lucide-react'
import { phrases, speak, type Phrase } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { phraseIcon, phraseWho, urgent, type Who } from '@/lib/phraseMeta'
import { SignCard } from '@/components/app/SignCard'

const filters: { id: 'all' | Who; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'patient', label: 'Patient says' }, { id: 'staff', label: 'Staff says' },
]

export default function Phrases() {
  const router = useRouter()
  const [{ lang }] = useSession()
  const [filter, setFilter] = useState<'all' | Who>('all')
  const [open, setOpen] = useState<Phrase | null>(null)
  const list = phrases.filter((p) => filter === 'all' || phraseWho(p.id) === filter || phraseWho(p.id) === 'both')

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <header className="flex items-center gap-3 px-5 pt-4">
        <button onClick={() => (history.length > 1 ? router.back() : router.push('/live'))} aria-label="Back"
          className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-soft">
          <ArrowLeft className="size-5" />
        </button>
      </header>

      <main className="px-5 pb-10 pt-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Hospital OPD · {phrases.length} phrases</p>
        <h1 className="mt-2 text-[2rem] font-extrabold leading-tight tracking-tight text-navy">Phrase library</h1>
        <p className="mt-1 text-muted">Tap a phrase to show its sign.</p>

        <div role="tablist" className="mt-5 flex gap-2">
          {filters.map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
              className={`h-11 rounded-full px-4 text-sm font-semibold transition ${filter === f.id ? 'bg-navy text-cream' : 'bg-white text-navy shadow-soft'}`}>
              {f.label}
            </button>
          ))}
        </div>

        <ul className="mt-5 space-y-2.5">
          {list.map((p) => {
            const Icon = phraseIcon(p.id)
            const red = urgent(p.id)
            return (
              <li key={p.id}>
                <button onClick={() => setOpen(p)} className="flex w-full items-center gap-4 rounded-3xl bg-white p-3 pr-4 text-left shadow-soft active:scale-[0.99]">
                  <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${red ? 'bg-[#C2410C] text-white' : phraseWho(p.id) === 'staff' ? 'bg-saffron/15 text-[#B8600F]' : 'bg-teal/10 text-teal'}`}>
                    <Icon className="size-7" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[17px] font-bold leading-snug text-navy">{p.text[lang]}</span>
                    {lang !== 'en' && <span className="block truncate text-sm text-muted">{p.text.en}</span>}
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-navy/30" />
                </button>
              </li>
            )
          })}
        </ul>
      </main>

      {open && (
        <div className="fixed inset-0 z-40 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={open.text.en}>
          <button className="absolute inset-0 bg-navy-deep/50 backdrop-blur-sm" aria-label="Close" onClick={() => setOpen(null)} />
          <div className="animate-rise relative w-full max-w-md rounded-t-[2rem] bg-cream px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-navy/15" />
            <button onClick={() => setOpen(null)} aria-label="Close" className="absolute right-4 top-4 z-10 grid size-11 place-items-center rounded-full bg-white text-navy shadow-soft">
              <X className="size-5" />
            </button>
            <SignCard key={open.id} phrase={open} lang={lang} compact />
            <button onClick={() => speak(open.text[lang], lang)}
              className="mt-4 flex h-16 w-full items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy active:scale-[0.98]">
              <Volume2 className="size-6" /> Speak aloud
            </button>
          </div>
        </div>
      )}
    </>
  )
}
