'use client'
import { useState } from 'react'
import { Volume2, Hand } from 'lucide-react'
import { phrases, speak, type Lang } from '@/lib/engine'
import { phraseIcon } from '@/lib/phraseMeta'

const tabs: { id: Lang; label: string }[] = [
  { id: 'en', label: 'English' }, { id: 'hi', label: 'हिन्दी' }, { id: 'bn', label: 'বাংলা' },
]

/** Tap a sentence, hear the real voice the counter staff would hear. */
export function LiveTry() {
  const [lang, setLang] = useState<Lang>('en')
  const [active, setActive] = useState<string | null>(null)
  const patient = phrases.filter((p) => p.role === 'patient').slice(0, 8)
  const current = phrases.find((p) => p.id === active)

  const play = (id: string) => {
    const p = phrases.find((x) => x.id === id)
    if (!p) return
    setActive(id)
    speak(p.text[lang], lang)
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="rounded-[2rem] border border-navy/[0.08] bg-white p-5 shadow-soft sm:p-7">
        <div role="tablist" aria-label="Staff language" className="inline-flex rounded-full bg-navy/[0.06] p-1">
          {tabs.map((t) => (
            <button key={t.id} role="tab" aria-selected={lang === t.id} onClick={() => setLang(t.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${lang === t.id ? 'bg-navy text-cream shadow-soft' : 'text-muted hover:text-navy'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {patient.map((p) => {
            const Icon = phraseIcon(p.id)
            const on = active === p.id
            return (
              <li key={p.id}>
                <button onClick={() => play(p.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition ${on ? 'border-teal bg-teal/10' : 'border-navy/[0.08] bg-cream/50 hover:border-navy/20 hover:bg-white'}`}>
                  <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${on ? 'bg-teal text-white' : 'bg-navy text-cream'}`}><Icon className="size-5" /></span>
                  <span className="min-w-0 flex-1 font-semibold leading-snug text-navy">{p.text[lang]}</span>
                  <Volume2 className={`size-4 shrink-0 ${on ? 'text-teal' : 'text-navy/30'}`} />
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="flex flex-col justify-between gap-6 rounded-[2rem] bg-navy p-7 text-cream shadow-lift">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-saffron">What the staff hears</p>
          <div key={active ?? 'idle'} className="animate-rise mt-4 min-h-[8.5rem] rounded-3xl bg-cream/[0.07] p-5">
            {current ? (
              <>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal">
                  <Hand className="size-4" /> Patient signed
                </span>
                <p className="mt-3 text-2xl font-extrabold leading-snug">{current.text[lang]}</p>
                <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-cream/70">
                  <Volume2 className="size-4 text-saffron" /> Speaking aloud…
                </p>
              </>
            ) : (
              <p className="pt-2 text-lg leading-relaxed text-cream/70">Choose a sentence on the left. SignSetu speaks it in a natural Indian voice.</p>
            )}
          </div>
        </div>
        <p className="text-sm leading-relaxed text-cream/60">Voice clips are bundled with the app, so they play even on a weak connection.</p>
      </div>
    </div>
  )
}
