'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Mic, Square, Hand, LibraryBig, MessageCircleQuestion } from 'lucide-react'
import { listen, phrases, type Lang, type Phrase } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { settingLabel } from '@/lib/phraseMeta'
import { SignCard } from '@/components/app/SignCard'

type Heard = { phrase: Phrase | null; heard: string; why?: 'silent' | 'unsupported' | 'denied' | 'failed' }
const whyTitle: Record<NonNullable<Heard['why']>, string> = {
  unsupported: 'Voice needs Chrome or Edge', silent: 'Didn’t hear anything',
  denied: 'Microphone is blocked', failed: 'Voice isn’t working right now',
}
const LISTEN_MS = 10000 // give up and offer quick replies if nothing is heard

// Common staff replies, offered as one-tap fallbacks when speech isn't matched.
const quick = phrases.filter((p) => p.role === 'staff')

export default function Voice() {
  const [{ setting, lang }] = useSession()
  const [listening, setListening] = useState(false)
  const [result, setResult] = useState<Heard | null>(null)
  const stopRef = useRef<(() => void) | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const stop = () => { clearTimeout(timer.current); stopRef.current?.(); stopRef.current = null; setListening(false) }
  useEffect(() => () => { clearTimeout(timer.current); stopRef.current?.() }, [])

  const toggle = () => {
    if (listening) return stop()
    if (!('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      return setResult({ phrase: null, heard: '', why: 'unsupported' })
    }
    setListening(true)
    stopRef.current = listen(lang, (phrase, heard) => { setResult({ phrase, heard }); stop() },
      (why) => { stop(); setResult({ phrase: null, heard: '', why }) })
    timer.current = setTimeout(() => { stop(); setResult({ phrase: null, heard: '', why: 'silent' }) }, LISTEN_MS)
  }
  const show = (id: string) => { stop(); const p = phrases.find((x) => x.id === id); if (p) setResult({ phrase: p, heard: '' }) }

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-4">
        <Link href="/live" aria-label="Back to camera" className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-soft">
          <ArrowLeft className="size-5" />
        </Link>
        <span className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-navy shadow-soft">
          {settingLabel[setting]} · {lang.toUpperCase()}
        </span>
        <span className="size-12" />
      </header>

      <main className="flex flex-1 flex-col px-5 pb-44 pt-6" aria-live="polite">
        {listening ? (
          <div className="animate-rise flex flex-1 flex-col items-center justify-center text-center">
            <div className="flex h-16 items-end gap-1.5" aria-hidden>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <span key={i} className="w-2.5 animate-pulse rounded-full bg-saffron" style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${i * 120}ms` }} />
              ))}
            </div>
            <p className="mt-6 text-3xl font-extrabold text-navy">Listening…</p>
            <p className="mt-2 text-lg text-muted">Speak clearly, one sentence.</p>
          </div>
        ) : result?.phrase ? (
          <div key={result.phrase.id + result.heard} className="animate-rise">
            <p className="text-xs font-bold uppercase tracking-wider text-[#B8600F]">Staff said</p>
            {result.heard && <p className="mt-1 text-lg text-muted">“{result.heard}”</p>}
            <div className="mt-4"><SignCard key={result.phrase.id} phrase={result.phrase} lang={lang} media="aspect-[4/3]" /></div>
          </div>
        ) : result ? (
          <div className="animate-rise">
            <span className="grid size-16 place-items-center rounded-2xl bg-saffron/15 text-[#B8600F]"><MessageCircleQuestion className="size-8" /></span>
            <h1 className="mt-5 text-[1.75rem] font-extrabold leading-tight tracking-tight text-navy">
              {result.why ? whyTitle[result.why] : 'No matching sign yet'}
            </h1>
            {result.heard && <p className="mt-2 text-lg text-muted">Heard: “{result.heard}”</p>}
            {result.why === 'silent' && <p className="mt-2 text-lg text-muted">Check the mic is allowed, then tap it and speak closer to the phone.</p>}
            {result.why === 'denied' && <p className="mt-2 text-lg text-muted">Tap the lock icon next to the web address, set Microphone to Allow, then tap the mic again.</p>}
            {result.why === 'failed' && <p className="mt-2 text-lg text-muted">Speech recognition needs an internet connection. Tap a reply below; it works offline.</p>}
            {result.why === 'unsupported' && <p className="mt-2 text-lg text-muted">This browser can’t listen. Open SignSetu in Chrome, or tap a reply below.</p>}
            <p className="mt-6 font-semibold text-navy">Show one of these instead:</p>
            <QuickPicks lang={lang} onPick={show} />
          </div>
        ) : (
          <div className="animate-rise">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-saffron">Staff speaks</p>
            <h1 className="mt-2 text-[1.75rem] font-extrabold leading-tight tracking-tight text-navy">Tap the mic and speak.</h1>
            <p className="mt-2 text-lg text-muted">The patient sees your words as text and as a sign.</p>
            <p className="mt-6 font-semibold text-navy">Or tap a quick reply:</p>
            <QuickPicks lang={lang} onPick={show} />
          </div>
        )}
      </main>

      {/* Thumb-zone controls */}
      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-cream via-cream to-cream/0 pt-10">
        <div className="mx-auto flex max-w-md items-center justify-between px-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <Link href="/phrases" aria-label="Phrase library" className="flex flex-col items-center gap-1 text-xs font-semibold text-navy">
            <span className="grid size-14 place-items-center rounded-full bg-white shadow-soft"><LibraryBig className="size-6" /></span>Phrases
          </Link>
          <button onClick={toggle} aria-label={listening ? 'Stop listening' : 'Start listening'} aria-pressed={listening} className="relative grid size-24 place-items-center">
            {listening && <span className="absolute inset-0 rounded-full bg-saffron/50 animate-pulse-ring" />}
            <span className={`relative grid size-24 place-items-center rounded-full shadow-lift transition active:scale-95 ${listening ? 'bg-navy text-cream' : 'bg-saffron text-navy'}`}>
              {listening ? <Square className="size-8 fill-current" /> : <Mic className="size-10" />}
            </span>
          </button>
          <Link href="/live" aria-label="Back to signing" className="flex flex-col items-center gap-1 text-xs font-semibold text-navy">
            <span className="grid size-14 place-items-center rounded-full bg-white shadow-soft"><Hand className="size-6" /></span>Sign
          </Link>
        </div>
      </div>
    </>
  )
}

function QuickPicks({ lang, onPick }: { lang: Lang; onPick: (id: string) => void }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-3">
      {quick.map((p) => (
        <button key={p.id} onClick={() => onPick(p.id)} className="min-h-16 rounded-2xl bg-white px-4 py-3 text-left odd:last:col-span-2 text-base font-semibold leading-snug text-navy shadow-soft active:scale-[0.98]">
          {p.text[lang]}
        </button>
      ))}
    </div>
  )
}
