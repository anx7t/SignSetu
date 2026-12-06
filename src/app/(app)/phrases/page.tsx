'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronRight, Search, Volume2, X } from 'lucide-react'
import { phrases, speak, type Phrase, type PhraseRole } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { phraseIcon, urgent, groupLabelFor } from '@/lib/phraseMeta'
import { SignCard } from '@/components/app/SignCard'

const filters: { id: 'all' | PhraseRole; label: string }[] = [
  { id: 'all', label: 'All' }, { id: 'patient', label: 'Patient says' }, { id: 'staff', label: 'Staff says' },
]

export default function Phrases() {
  const router = useRouter()
  const [{ lang }] = useSession()
  const [filter, setFilter] = useState<'all' | PhraseRole>('all')
  const [open, setOpen] = useState<Phrase | null>(null)
  const [q, setQ] = useState('')
  const needle = q.trim().toLowerCase()
  const list = phrases.filter((p) => (filter === 'all' || p.role === filter)
    && (!needle || p.text[lang].toLowerCase().includes(needle) || p.text.en.toLowerCase().includes(needle)))
  // Group into labelled sections (in dataset order) unless the user is searching.
  const sections = needle ? [{ label: '', items: list }] : list.reduce<{ label: string; items: Phrase[] }[]>((acc, p) => {
    const label = groupLabelFor(p)
    const g = acc.find((x) => x.label === label)
    if (g) g.items.push(p)
    else acc.push({ label, items: [p] })
    return acc
  }, [])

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

        <label className="relative mt-4 block">
          <span className="sr-only">Search phrases</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-navy/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search phrases"
            className="h-12 w-full rounded-full border border-navy/10 bg-white pl-11 pr-4 text-[16px] text-navy shadow-soft outline-none placeholder:text-muted focus:border-teal" />
        </label>

        {list.length === 0 && <p className="mt-8 text-center text-muted">No phrase matches “{q}”.</p>}

        {sections.map((sec) => (
          <section key={sec.label || 'results'} className="mt-6">
            {sec.label && <h2 className="mb-2.5 text-xs font-bold uppercase tracking-[0.16em] text-muted">{sec.label}</h2>}
            <ul className="space-y-2.5">
              {sec.items.map((p) => {
                const Icon = phraseIcon(p.id)
                const red = urgent(p.id)
                return (
                  <li key={p.id} className="flex items-center gap-2 rounded-3xl bg-white p-3 pr-2 shadow-soft">
                    <button onClick={() => setOpen(p)} className="flex min-w-0 flex-1 items-center gap-4 text-left active:scale-[0.99]">
                      <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${red ? 'bg-[#C2410C] text-white' : p.role === 'staff' ? 'bg-saffron/15 text-[#B8600F]' : 'bg-teal/10 text-teal'}`}>
                        <Icon className="size-7" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[17px] font-bold leading-snug text-navy">{p.text[lang]}</span>
                        {lang !== 'en' && <span className="block truncate text-sm text-muted">{p.text.en}</span>}
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-navy/30" />
                    </button>
                    <button onClick={() => speak(p.text[lang], lang)} aria-label={`Hear: ${p.text[lang]}`}
                      className="grid size-12 shrink-0 place-items-center rounded-full bg-navy/[0.06] text-navy transition active:scale-95">
                      <Volume2 className="size-5" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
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
