'use client'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Hospital, Landmark, Building2, Check, Volume2, TriangleAlert, PlayCircle } from 'lucide-react'
import { useHasVoice } from '@/lib/voice'
import { phrases, speak, type Lang } from '@/lib/engine'
import { useSession, type Setting } from '@/lib/session'
import { LogoMark } from '@/components/brand/Logo'

const settings: { id: Setting; Icon: typeof Hospital; title: string; sub: string; ready: boolean }[] = [
  { id: 'opd', Icon: Hospital, title: 'Hospital OPD', sub: 'Registration and OPD counters', ready: true },
  { id: 'bank', Icon: Landmark, title: 'Bank branch', sub: 'Cash, passbook and KYC desks', ready: false },
  { id: 'govt', Icon: Building2, title: 'Government office', sub: 'Certificates and service counters', ready: false },
]

const langs: { id: Lang; glyph: string; name: string }[] = [
  { id: 'en', glyph: 'Aa', name: 'English' },
  { id: 'hi', glyph: 'अ', name: 'हिन्दी' },
  { id: 'bn', glyph: 'অ', name: 'বাংলা' },
]

export default function Setup() {
  const [{ setting, lang }, update] = useSession()
  const voiceOk = useHasVoice(lang)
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

      <main className="flex-1 px-5 pb-36 pt-6">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Setup · once per counter</p>
        <h1 className="mt-2 text-[2rem] font-extrabold leading-tight tracking-tight text-navy">Where is this phone?</h1>

        <div role="radiogroup" aria-label="Setting" className="mt-6 space-y-3">
          {settings.map(({ id, Icon, title, sub, ready }) => {
            const on = setting === id
            return (
              <button
                key={id} role="radio" aria-checked={on} disabled={!ready}
                onClick={() => update({ setting: id })}
                className={`flex w-full items-center gap-4 rounded-3xl border-2 bg-white p-4 text-left transition ${
                  on ? 'border-navy shadow-soft' : 'border-transparent'} ${ready ? 'active:scale-[0.99]' : 'opacity-55'}`}
              >
                <span className={`grid size-14 shrink-0 place-items-center rounded-2xl ${on ? 'bg-navy text-cream' : 'bg-navy/8 text-navy'}`}>
                  <Icon className="size-7" />
                </span>
                <span className="flex-1">
                  <span className="block text-lg font-bold text-navy">{title}</span>
                  <span className="block text-sm text-muted">{ready ? sub : 'Coming after the OPD pilot'}</span>
                </span>
                {ready ? (
                  <span className={`grid size-7 place-items-center rounded-full border-2 ${on ? 'border-teal bg-teal text-white' : 'border-navy/20'}`}>
                    {on && <Check className="size-4" strokeWidth={3} />}
                  </span>
                ) : (
                  <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-bold text-muted">Soon</span>
                )}
              </button>
            )
          })}
        </div>

        <h2 className="mt-10 text-2xl font-extrabold tracking-tight text-navy">Staff language</h2>
        <p className="mt-1 text-muted">What the staff hear and speak.</p>

        <div role="radiogroup" aria-label="Language" className="mt-4 grid grid-cols-3 gap-3">
          {langs.map((l) => {
            const on = lang === l.id
            return (
              <button
                key={l.id} role="radio" aria-checked={on} onClick={() => update({ lang: l.id })}
                className={`flex h-28 flex-col items-center justify-center gap-1 rounded-3xl border-2 transition active:scale-[0.97] ${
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

        <Link href="/demo" className="mt-6 flex items-center justify-center gap-2 py-3 font-semibold text-navy">
          <PlayCircle className="size-5" /> No camera? Watch a 30-second demo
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
