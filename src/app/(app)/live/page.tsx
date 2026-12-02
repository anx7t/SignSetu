'use client'
import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, Volume2, VolumeX, Mic, Hand, CameraOff, RotateCcw, Lock, Settings2, PlayCircle, WifiOff } from 'lucide-react'
import { startCamera, speak, type SignResult } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { phraseIcon, settingLabel, urgent } from '@/lib/phraseMeta'
import { StateScreen } from '@/components/app/StateScreen'
import { useWakeLock } from '@/lib/useWakeLock'

const MIN_CONFIDENCE = 0.7 // below this we ask the patient to sign again instead of speaking a guess
const REPEAT_MS = 4000 // the same sign held still is spoken once, not every frame
const SLOW_MS = 12000 // first load downloads the hand model; on venue Wi-Fi offer the demo instead of a stuck spinner

// getUserMedia errors that mean "camera problem"; anything else is the sign reader failing to load.
const CAMERA_ERRORS = ['NotFoundError', 'NotReadableError', 'OverconstrainedError', 'AbortError']

type Status = 'loading' | 'live' | 'denied' | 'nocamera' | 'insecure' | 'engine'
type Signal = 'none' | 'hand' | 'unsure'

export default function Live() {
  const [{ setting, lang }, , ready] = useSession()
  useWakeLock()
  const video = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [signal, setSignal] = useState<Signal>('none')
  const [current, setCurrent] = useState<SignResult | null>(null)
  const [earlier, setEarlier] = useState<SignResult[]>([])
  const [autoSpeak, setAutoSpeak] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [slow, setSlow] = useState(false)
  const currentRef = useRef<SignResult | null>(null)
  const autoSpeakRef = useRef(autoSpeak)
  autoSpeakRef.current = autoSpeak

  useEffect(() => {
    if (!ready || !video.current) return
    if (!window.isSecureContext) return setStatus('insecure')
    let stop: (() => void) | undefined
    let dead = false
    const last = { id: '', t: 0 }
    setStatus('loading')
    setSlow(false)
    const el = video.current
    const slowTimer = setTimeout(() => setSlow(true), SLOW_MS)
    // If the engine fails after the camera opened, nothing else turns the camera off.
    const releaseCamera = () => {
      const s = el.srcObject as MediaStream | null
      s?.getTracks().forEach((t) => t.stop())
      el.srcObject = null
    }

    startCamera(video.current, lang, (r) => {
      if (!r) return setSignal('none')
      if (r.confidence < MIN_CONFIDENCE) return setSignal('unsure')
      setSignal('hand')
      const now = Date.now()
      const repeat = r.phraseId === last.id && now - last.t < REPEAT_MS
      last.id = r.phraseId; last.t = now
      if (repeat) return
      const prev = currentRef.current
      if (prev) setEarlier((e) => [prev, ...e].slice(0, 6))
      currentRef.current = r
      setCurrent(r)
      if (autoSpeakRef.current) speak(r.text, lang)
    })
      .then((s) => { clearTimeout(slowTimer); if (dead) s(); else { stop = s; setStatus('live') } })
      .catch((e: Error) => {
        clearTimeout(slowTimer)
        releaseCamera()
        if (dead) return
        const name = e?.name ?? ''
        setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : CAMERA_ERRORS.includes(name) ? 'nocamera' : 'engine')
      })

    return () => { dead = true; clearTimeout(slowTimer); stop?.() }
  }, [ready, lang, attempt])

  const retry = () => setAttempt((n) => n + 1)
  const setupLink = <Link href="/setup" className="flex h-14 items-center justify-center gap-2 rounded-full font-semibold text-navy"><Settings2 className="size-5" /> Change setup</Link>
  const demoLink = <Link href="/demo" className="flex h-16 items-center justify-center gap-2.5 rounded-full bg-navy text-lg font-bold text-cream"><PlayCircle className="size-6" /> Play demo instead</Link>
  const retryBtn = <button onClick={retry} className="flex h-16 items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy"><RotateCcw className="size-5" /> Try again</button>

  if (status === 'denied') return (
    <StateScreen Icon={CameraOff} title="Camera is blocked" body="SignSetu needs the camera to read signs. Nothing is recorded or uploaded."
      steps={['Tap the lock icon next to the web address', 'Set Camera to Allow', 'Come back and tap Try again']}>
      {retryBtn}{demoLink}{setupLink}
    </StateScreen>
  )
  if (status === 'nocamera') return (
    <StateScreen Icon={CameraOff} title="No camera found" body="We couldn't start a camera on this device. Close other apps using the camera, then try again.">
      {retryBtn}{demoLink}{setupLink}
    </StateScreen>
  )
  if (status === 'engine') return (
    <StateScreen Icon={WifiOff} title="Sign reader didn't load" body="The camera works, but the hand-reading model couldn't load. It downloads once, then works offline.">
      {retryBtn}{demoLink}{setupLink}
    </StateScreen>
  )
  if (status === 'insecure') return (
    <StateScreen Icon={Lock} title="Open with https" body="Phones only allow the camera on secure pages. Open SignSetu from its https link, or from localhost on this device.">
      {demoLink}{setupLink}
    </StateScreen>
  )

  const Icon = current ? phraseIcon(current.phraseId) : Hand
  const frame = signal === 'hand' ? 'border-teal' : signal === 'unsure' ? 'border-saffron' : 'border-white/70'

  return (
    <div className="fixed inset-0 overflow-hidden bg-navy-deep">
      <video ref={video} playsInline muted autoPlay className="absolute inset-0 size-full -scale-x-100 object-cover" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-navy-deep/80 to-transparent" />

      <div className="relative mx-auto flex h-full max-w-md flex-col">
        <div className="tricolour h-1" />
        {/* Top bar */}
        <header className="flex items-center justify-between px-4 pt-3">
          <Link href="/setup" aria-label="Back to setup" className="grid size-12 place-items-center rounded-full bg-white/15 text-white backdrop-blur-md">
            <ArrowLeft className="size-5" />
          </Link>
          <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-md">
            {settingLabel[setting]} · {lang.toUpperCase()}
          </span>
          <button onClick={() => setAutoSpeak((v) => !v)} aria-pressed={autoSpeak} aria-label={autoSpeak ? 'Auto-speak on' : 'Auto-speak off'}
            className={`grid size-12 place-items-center rounded-full backdrop-blur-md ${autoSpeak ? 'bg-white text-navy' : 'bg-white/15 text-white'}`}>
            {autoSpeak ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
          </button>
        </header>

        {/* Guide frame + status */}
        <div className="relative mx-8 mb-5 mt-4 flex-1">
          {status === 'loading' ? (
            <div className="grid h-full place-items-center text-center text-white">
              <div><span className="mx-auto block size-10 animate-spin rounded-full border-4 border-white/25 border-t-saffron" />
                <p className="mt-4 font-semibold">Starting camera…</p>
                {slow && (
                  <div className="animate-rise mt-6">
                    <p className="text-sm text-white/80">Taking longer than usual. The first start downloads the sign reader.</p>
                    <Link href="/demo" className="pointer-events-auto mt-4 inline-flex h-12 items-center gap-2 rounded-full bg-white px-5 font-bold text-navy">
                      <PlayCircle className="size-5" /> Play demo instead
                    </Link>
                  </div>
                )}</div>
            </div>
          ) : (
            <>
              {['left-0 top-0 border-l-4 border-t-4 rounded-tl-[1.75rem]', 'right-0 top-0 border-r-4 border-t-4 rounded-tr-[1.75rem]',
                'left-0 bottom-0 border-l-4 border-b-4 rounded-bl-[1.75rem]', 'right-0 bottom-0 border-r-4 border-b-4 rounded-br-[1.75rem]'].map((c) => (
                <span key={c} className={`absolute size-14 transition-colors ${frame} ${c}`} />
              ))}
              <StatusChip signal={signal} />
            </>
          )}
        </div>

        {/* Result sheet */}
        <section className="rounded-t-[2rem] bg-cream px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 shadow-lift" aria-live="polite">
          {current ? (
            <div key={`${current.phraseId}${earlier.length}`} className="animate-rise">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-bold uppercase tracking-wider ${urgent(current.phraseId) ? 'text-[#C2410C]' : 'text-teal'}`}>
                  {urgent(current.phraseId) ? 'Urgent · patient signed' : 'Patient signed'}
                </span>
                <span className="text-xs font-semibold text-muted">{Math.round(current.confidence * 100)}% sure</span>
              </div>
              <div className="mt-3 flex items-center gap-4">
                <span className={`grid size-16 shrink-0 place-items-center rounded-2xl ${urgent(current.phraseId) ? 'bg-[#C2410C] text-white' : 'bg-teal/10 text-teal'}`}>
                  <Icon className="size-8" />
                </span>
                <p className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-navy">{current.text}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4 py-1">
              <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-navy/8 text-navy"><Hand className="size-8" /></span>
              <div>
                <p className="text-xl font-bold text-navy">Waiting for a sign</p>
                <p className="text-muted">Ask the patient to sign inside the frame.</p>
              </div>
            </div>
          )}

          {earlier.length > 0 && (
            <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
              {earlier.map((r, i) => (
                <button key={i} onClick={() => speak(r.text, lang)} className="flex h-11 shrink-0 items-center rounded-full border border-navy/10 bg-white px-4 text-[15px] font-medium text-ink active:bg-sand">
                  {r.text}
                </button>
              ))}
            </div>
          )}

          <div className="mt-5 flex gap-3">
            <button onClick={() => current && speak(current.text, lang)} disabled={!current}
              className="flex h-16 flex-1 items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy transition active:scale-[0.98] disabled:opacity-40">
              <Volume2 className="size-6" /> Speak
            </button>
            <Link href="/voice" aria-label="Staff reply by voice"
              className="flex h-16 items-center justify-center gap-2 rounded-full bg-navy px-6 font-bold text-cream active:scale-[0.98]">
              <Mic className="size-6" /> Reply
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}

function StatusChip({ signal }: { signal: Signal }) {
  const s = {
    hand: { cls: 'bg-leaf text-white', dot: 'bg-white', text: 'Sign detected' },
    unsure: { cls: 'bg-saffron text-navy', dot: 'bg-navy', text: 'Not sure, please sign again' },
    none: { cls: 'bg-white/90 text-navy', dot: 'bg-navy/30', text: 'No hand in view' },
  }[signal]
  return (
    <span role="status" className={`absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-bold shadow-soft ${s.cls}`}>
      <span className={`size-2 rounded-full ${s.dot} ${signal === 'hand' ? 'animate-pulse' : ''}`} /> {s.text}
    </span>
  )
}
