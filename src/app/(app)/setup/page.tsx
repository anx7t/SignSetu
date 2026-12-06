'use client'
import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Hospital, Landmark, Building2, Volume2, TriangleAlert, PlayCircle } from 'lucide-react'
import { useHasVoice } from '@/lib/voice'
import { phrases, speak, type Lang } from '@/lib/engine'
import { useSession, type Setting } from '@/lib/session'
import { LogoMark } from '@/components/brand/Logo'

const settings: { id: Setting; Icon: typeof Hospital; title: string; sub: string; ready: boolean }[] = [
  { id: 'opd', Icon: Hospital, title: 'Hospital', sub: 'Registration and OPD counters', ready: true },
  { id: 'bank', Icon: Landmark, title: 'Bank', sub: 'Cash, passbook and KYC desks', ready: false },
  { id: 'govt', Icon: Building2, title: 'Govt office', sub: 'Certificates and service counters', ready: false },
]

const langs: { id: Lang; glyph: string; name: string }[] = [
  { id: 'en', glyph: 'Aa', name: 'English' },
  { id: 'hi', glyph: 'अ', name: 'हिन्दी' },
  { id: 'bn', glyph: 'অ', name: 'বাংলা' },
]

export default function Setup() {
  const [{ setting, lang }, update] = useSession()
  const voiceOk = useHasVoice(lang)
  const [peek, setPeek] = useState<Setting | null>(null) // a not-yet-ready setting the user tapped
  const sample = phrases.find((p) => p.id === 'need_doctor') ?? phrases[0]

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-4">
        <Link href="/" aria-label="Back to home" className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-soft">
          <ArrowLeft className="size-5" />
        </Link>
        <LogoMark className="size-9" />
        <span className="size-12" />
      </header>

      <main className="flex-1 px-5 pb-32 pt-5">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Setup · once per counter</p>
        <h1 className="mt-2 text-[1.75rem] font-extrabold leading-tight tracking-tight text-navy">Where is this phone?</h1>

        <div role="radiogroup" aria-label="Setting" className="mt-4 grid grid-cols-3 gap-3">
          {settings.map(({ id, Icon, title, ready }) => {
            const on = setting === id
            return (
              <button
                key={id} role="radio" aria-checked={on}
                onClick={() => { if (ready) { setPeek(null); update({ setting: id }) } else setPeek(id) }}
                className={`relative flex h-24 flex-col items-center justify-center gap-1.5 rounded-3xl border-2 transition active:scale-[0.97] ${
                  on ? `border-navy bg-navy text-cream shadow-soft ${peek ? 'opacity-70' : ''}`
                    : ready ? 'border-transparent bg-white text-navy'
                    : `border-dashed ${peek === id ? 'border-navy/50 bg-white' : 'border-navy/20 bg-white/50'} text-navy/70`}`}
              >
                <Icon className="size-7" />
                <span className="text-sm font-semibold">{title}</span>
                {!ready && <span className="absolute right-2 top-2 rounded-full bg-saffron/20 px-1.5 py-0.5 text-[10px] font-bold text-[#B8600F]">Next</span>}
              </button>
            )
          })}
        </div>
        {peek ? (
          <p className="animate-rise mt-2 rounded-2xl bg-saffron/15 p-3 text-sm text-ink">
            <strong className="text-navy">{settings.find((s) => s.id === peek)?.title} counters are next.</strong>{' '}
            {settings.find((s) => s.id === peek)?.sub}. The hospital OPD pilot is ready to use today.
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted">{settings.find((s) => s.id === setting)?.sub}. Bank and government counters come after the OPD pilot.</p>
        )}

        <h2 className="mt-7 text-xl font-extrabold tracking-tight text-navy">Staff language</h2>
        <p className="mt-1 text-muted">What the staff hear and speak.</p>

        <div role="radiogroup" aria-label="Language" className="mt-4 grid grid-cols-3 gap-3">
          {langs.map((l) => {
            const on = lang === l.id
            return (
              <button
                key={l.id} role="radio" aria-checked={on} onClick={() => update({ lang: l.id })}
                className={`flex h-24 flex-col items-center justify-center gap-1 rounded-3xl border-2 transition active:scale-[0.97] ${
                  on ? 'border-navy bg-navy text-cream shadow-soft' : 'border-transparent bg-white text-navy'}`}
              >
                <span className="text-3xl font-bold leading-none">{l.glyph}</span>
                <span className={`text-sm font-semibold ${on ? 'text-cream/80' : 'text-muted'}`}>{l.name}</span>
              </button>
            )
          })}
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-3xl bg-teal/10 p-4">
          <div className="flex-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-teal">Staff will hear</p>
            <p key={lang} className="animate-rise mt-1 text-lg font-semibold text-navy">“{sample.text[lang]}”</p>
          </div>
          <button
            onClick={() => speak(sample.text[lang], lang)} aria-label="Play voice sample"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-white text-navy shadow-soft active:scale-95"
          >
            <Volume2 className="size-6" />
          </button>
        </div>

        {!voiceOk && (
          <div className="animate-rise mt-3 flex gap-3 rounded-3xl bg-saffron/15 p-4 text-[15px] text-ink">
            <TriangleAlert className="mt-0.5 size-5 shrink-0 text-[#B8600F]" />
            <p>This phone has no {langs.find((l) => l.id === lang)?.name} voice. Text still shows on screen. To add one: Settings → Text-to-speech → install the language.</p>
          </div>
        )}

        <Link href="/demo" className="mt-4 flex min-h-11 items-center justify-center gap-2 font-semibold text-navy">
          <PlayCircle className="size-5" /> No camera? Watch the demo
        </Link>
      </main>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-cream via-cream to-cream/0 pt-8">
        <div className="mx-auto max-w-md px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <Link
            href="/live"
            className="flex h-16 items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy shadow-[0_10px_30px_-10px_rgb(242_140_40/0.8)] active:scale-[0.98]"
          >
            Start interpreting <ArrowRight className="size-5" />
          </Link>
        </div>
      </div>
    </>
  )
}
