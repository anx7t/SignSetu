'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Mic, Play, Pause, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX, Hand } from 'lucide-react'
import { phrases, speak, type Phrase } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { phraseIcon } from '@/lib/phraseMeta'
import { SignCard } from '@/components/app/SignCard'
import { useWakeLock } from '@/lib/useWakeLock'

// Scripted OPD conversation for when the camera or mic fails on stage. Turns whose phrase id
// is missing from the engine are skipped, so this survives the real engine renaming phrases.
const SCRIPT: [who: 'patient' | 'staff', id: string][] = [
  ['patient', 'appointment'], ['staff', 'staff_show_id'], ['patient', 'fever'],
  ['patient', 'feel_dizzy'], ['staff', 'staff_sit_wait'], ['patient', 'thank_you'],
]
const DETECT_MS = 1500 // "reading sign…" / "staff speaking…"
const SHOW_MS = 3800 // result on screen, spoken aloud

type Turn = { who: 'patient' | 'staff'; phrase: Phrase }
const turns: Turn[] = SCRIPT.flatMap(([who, id]) => {
  const phrase = phrases.find((p) => p.id === id)
  return phrase ? [{ who, phrase }] : []
})

export default function Demo() {
  const [{ lang }] = useSession()
  useWakeLock()
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState<'detect' | 'show'>('detect')
  const [playing, setPlaying] = useState(true)
  const [sound, setSound] = useState(true)
  const done = step >= turns.length
  const turn = turns[Math.min(step, turns.length - 1)]

  useEffect(() => {
    if (!playing || done) return
    if (phase === 'detect') {
      const t = setTimeout(() => setPhase('show'), DETECT_MS)
      return () => clearTimeout(t)
    }
    if (sound) speak(turn.phrase.text[lang], lang)
    const t = setTimeout(() => { setStep((s) => s + 1); setPhase('detect') }, SHOW_MS)
    return () => clearTimeout(t)
  }, [playing, phase, step, done, sound, turn, lang])

  const go = (s: number) => { setStep(Math.max(0, Math.min(s, turns.length - 1))); setPhase('show'); setPlaying(false) }
  const restart = () => { setStep(0); setPhase('detect'); setPlaying(true) }
  const patient = turn.who === 'patient'
  const Icon = phraseIcon(turn.phrase.id)
  const detecting = phase === 'detect' && !done

  return (
    <>
      <header className="flex items-center justify-between px-5 pt-4">
        <Link href="/setup" aria-label="Back to setup" className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-soft">
          <ArrowLeft className="size-5" />
        </Link>
        <span className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-cream">
          <span className="size-2 rounded-full bg-saffron" /> Demo · sample OPD visit
        </span>
        <button onClick={() => setSound((v) => !v)} aria-pressed={sound} aria-label={sound ? 'Mute demo' : 'Unmute demo'}
          className="grid size-12 place-items-center rounded-full bg-white text-navy shadow-soft">
          {sound ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
        </button>
      </header>

      <main className="flex-1 px-5 pb-40 pt-5" aria-live="polite">
        <div className="flex items-center justify-between">
          <p className={`text-xs font-bold uppercase tracking-[0.16em] ${patient ? 'text-teal' : 'text-[#B8600F]'}`}>
            {patient ? 'Patient signs → voice' : 'Staff speaks → sign'}
          </p>
          <p className="text-xs font-semibold text-muted">{Math.min(step + 1, turns.length)} of {turns.length}</p>
        </div>

        {/* Stage */}
        <div className="relative mt-3 grid h-40 place-items-center overflow-hidden rounded-[1.75rem] bg-gradient-to-b from-[#243577] to-navy-deep">
          {patient ? (
            <>
              <span className={`absolute inset-x-10 inset-y-5 rounded-[1.5rem] border-2 border-dashed transition-colors ${detecting ? 'border-cream/40' : 'border-teal'}`} />
              {detecting && <span className="absolute inset-x-10 top-5 h-0.5 bg-teal shadow-[0_0_12px_2px_rgb(16_163_154/0.7)] animate-scan" />}
              <Hand className="size-16 text-cream/90" strokeWidth={1.25} />
              <span className={`absolute bottom-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${detecting ? 'bg-white/90 text-navy' : 'bg-leaf text-white'}`}>
                {detecting ? 'Reading sign…' : 'Sign detected'}
              </span>
            </>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <span className="relative grid size-20 place-items-center">
                {detecting && <span className="absolute inset-0 rounded-full bg-saffron/40 animate-pulse-ring" />}
                <span className="relative grid size-20 place-items-center rounded-full bg-saffron text-navy"><Mic className="size-9" /></span>
              </span>
              <span className="text-xs font-semibold text-cream/80">{detecting ? 'Staff speaking…' : 'Heard'}</span>
            </div>
          )}
        </div>

        {/* Result */}
        <div className="mt-4 min-h-40">
          {!detecting && (patient ? (
            <div key={step} className="animate-rise rounded-[1.75rem] bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-teal">Patient signed</span>
                <span className="text-xs font-semibold text-muted">{93 + (step % 5)}% sure</span>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-teal/10 text-teal"><Icon className="size-8" /></span>
                <p className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-navy">{turn.phrase.text[lang]}</p>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-muted"><Volume2 className="size-4 text-navy" /> Spoken aloud for staff</p>
            </div>
          ) : (
            <div key={step} className="animate-rise"><SignCard key={turn.phrase.id} phrase={turn.phrase} lang={lang} compact media="aspect-[16/9]" /></div>
          ))}
        </div>

        {/* Progress */}
        <div className="mt-6 flex gap-1.5" aria-hidden>
          {turns.map((t, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < step || (i === step && !detecting) ? (t.who === 'patient' ? 'bg-teal' : 'bg-saffron') : 'bg-navy/10'}`} />
          ))}
        </div>
        {done && <p className="animate-rise mt-5 text-center text-lg font-semibold text-navy">Visit complete. Every sign heard, every word seen.</p>}
      </main>

      {/* Controls */}
      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-cream via-cream to-cream/0 pt-10">
        <div className="mx-auto flex max-w-md items-center justify-center gap-6 px-8 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
          <button onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous turn" className="grid size-14 place-items-center rounded-full bg-white text-navy shadow-soft disabled:opacity-40">
            <SkipBack className="size-6" />
          </button>
          <button onClick={() => (done ? restart() : setPlaying((p) => !p))} aria-label={done ? 'Replay demo' : playing ? 'Pause demo' : 'Play demo'}
            className="grid size-24 place-items-center rounded-full bg-saffron text-navy shadow-lift active:scale-95">
            {done ? <RotateCcw className="size-9" /> : playing ? <Pause className="size-9 fill-current" /> : <Play className="size-9 fill-current" />}
          </button>
          <button onClick={() => go(step + 1)} disabled={step >= turns.length - 1} aria-label="Next turn" className="grid size-14 place-items-center rounded-full bg-white text-navy shadow-soft disabled:opacity-40">
            <SkipForward className="size-6" />
          </button>
        </div>
      </div>
    </>
  )
}
