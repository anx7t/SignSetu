'use client'
import { use, useEffect, useRef, useState } from 'react'
import { Hand, WifiOff, Lock, CameraOff, RotateCcw } from 'lucide-react'
import { startCamera, speak, type SignResult } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { getRoomChannel } from '@/lib/room'
import { phraseIcon, urgent } from '@/lib/phraseMeta'
import { StateScreen } from '@/components/app/StateScreen'
import { SignAvatar } from '@/components/app/SignAvatar'
import { useWakeLock } from '@/lib/useWakeLock'
import type { RealtimeChannel } from '@supabase/supabase-js'

const REPEAT_MS = 4000
const CAMERA_ERRORS = ['NotFoundError', 'NotReadableError', 'OverconstrainedError', 'AbortError']

type Status = 'loading' | 'live' | 'denied' | 'nocamera' | 'insecure' | 'engine'

export default function PatientSession({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = use(params)
  const [{ lang }, , ready] = useSession()
  useWakeLock()

  const video = useRef<HTMLVideoElement>(null)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [current, setCurrent] = useState<SignResult | null>(null)
  const [staffReply, setStaffReply] = useState<string | null>(null)
  const [replyPhraseId, setReplyPhraseId] = useState<string | null>(null)
  const [showAvatar, setShowAvatar] = useState(false)
  const avatarTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [attempt, setAttempt] = useState(0)

  // Supabase channel — receive staff replies
  useEffect(() => {
    const ch = getRoomChannel(code)
    channelRef.current = ch
    ch
      .on('broadcast', { event: 'reply' }, ({ payload }) => {
        setStaffReply(payload.text as string)
        speak(payload.text as string, lang)
        // If staff sent a preset phrase, show its sign avatar in the corner
        if (payload.phraseId) {
          setReplyPhraseId(payload.phraseId as string)
          if (replyTimer.current) clearTimeout(replyTimer.current)
          replyTimer.current = setTimeout(() => setReplyPhraseId(null), 5000)
        }
      })
      .subscribe()
    return () => { ch.unsubscribe() }
  }, [code, lang])

  // Camera + recognition
  useEffect(() => {
    if (!ready || !video.current) return
    if (!window.isSecureContext) return setStatus('insecure')
    let stop: (() => void) | undefined
    let dead = false
    const last = { id: '', t: 0 }
    const el = video.current
    const releaseCamera = () => {
      const s = el.srcObject as MediaStream | null
      s?.getTracks().forEach((t) => t.stop())
      el.srcObject = null
    }

    startCamera(video.current, lang, (r) => {
      if (!r || r.confidence < 0.6) return
      const now = Date.now()
      if (r.phraseId === last.id && now - last.t < REPEAT_MS) return
      last.id = r.phraseId
      last.t = now
      setCurrent(r)
      setShowAvatar(true)
      if (avatarTimer.current) clearTimeout(avatarTimer.current)
      avatarTimer.current = setTimeout(() => setShowAvatar(false), 3500)
      channelRef.current?.send({
        type: 'broadcast',
        event: 'sign',
        payload: { phraseId: r.phraseId, text: r.text, confidence: r.confidence },
      })
    })
      .then((s) => {
        if (dead) s()
        else { stop = s; setStatus('live') }
      })
      .catch((e: Error) => {
        releaseCamera()
        if (dead) return
        const name = e?.name ?? ''
        setStatus(
          name === 'NotAllowedError' || name === 'SecurityError'
            ? 'denied'
            : CAMERA_ERRORS.includes(name)
              ? 'nocamera'
              : 'engine',
        )
      })

    return () => { dead = true; stop?.() }
  }, [ready, lang, attempt])

  const retry = () => setAttempt((n) => n + 1)

  if (status === 'denied')
    return (
      <StateScreen
        Icon={CameraOff}
        title="Camera is blocked"
        body="SignSetu needs the camera to read signs."
        steps={['Tap the lock icon next to the web address', 'Set Camera to Allow', 'Come back and tap Try again']}
      >
        <button onClick={retry} className="flex h-16 items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy w-full">
          <RotateCcw className="size-5" /> Try again
        </button>
      </StateScreen>
    )
  if (status === 'nocamera')
    return (
      <StateScreen Icon={CameraOff} title="No camera found" body="Close other apps using the camera, then try again.">
        <button onClick={retry} className="flex h-16 items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy w-full">
          <RotateCcw className="size-5" /> Try again
        </button>
      </StateScreen>
    )
  if (status === 'engine')
    return (
      <StateScreen Icon={WifiOff} title="Sign reader didn't load" body="The hand-reading model couldn't load. Try again.">
        <button onClick={retry} className="flex h-16 items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy w-full">
          <RotateCcw className="size-5" /> Try again
        </button>
      </StateScreen>
    )
  if (status === 'insecure')
    return (
      <StateScreen Icon={Lock} title="Open with https" body="Open SignSetu from its https link to allow camera access." />
    )

  const Icon = current ? phraseIcon(current.phraseId) : Hand

  return (
    <div className="fixed inset-0 overflow-hidden bg-navy-deep">
      <video
        ref={video}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 size-full -scale-x-100 object-cover"
      />

      {/* Top bar */}
      <div className="relative">
        <div className="tricolour h-1" />
        <div className="flex justify-center pt-3">
          <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold tracking-widest text-white backdrop-blur-md">
            Room {code}
          </span>
        </div>
      </div>

      {/* Staff reply — sign avatar in top-right corner */}
      {replyPhraseId && (
        <div className="pointer-events-none absolute right-4 top-16 flex flex-col items-center gap-1.5">
          <div className="animate-rise rounded-2xl ring-2 ring-saffron/60 shadow-lift overflow-hidden">
            <SignAvatar phraseId={replyPhraseId} size={130} />
          </div>
          <span className="rounded-full bg-saffron/90 px-2.5 py-0.5 text-[11px] font-bold text-navy backdrop-blur-sm">
            Staff reply
          </span>
        </div>
      )}

      {/* Patient own sign — avatar overlay center */}
      {showAvatar && current && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="animate-rise flex flex-col items-center gap-3 rounded-3xl bg-navy-deep/80 px-8 py-6 backdrop-blur-sm">
            <SignAvatar phraseId={current.phraseId} size={220} />
            <p className="text-sm font-bold text-white/70">Your sign</p>
          </div>
        </div>
      )}

      {/* Loading spinner */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="size-10 animate-spin rounded-full border-4 border-white/25 border-t-saffron" />
        </div>
      )}

      {/* Bottom sheet */}
      <div className="absolute inset-x-0 bottom-0 rounded-t-[2rem] bg-cream px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 shadow-lift">
        {/* Staff reply bubble */}
        {staffReply && (
          <div className="mb-4 rounded-2xl bg-navy/8 px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Staff replied
            </p>
            <p className="mt-1 text-lg font-semibold text-navy">{staffReply}</p>
          </div>
        )}

        {current ? (
          <div className="animate-rise">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                urgent(current.phraseId) ? 'text-[#C2410C]' : 'text-teal'
              }`}
            >
              {urgent(current.phraseId) ? 'Urgent · you signed' : 'You signed'}
            </span>
            <div className="mt-3 flex items-center gap-4">
              <span
                className={`grid size-16 shrink-0 place-items-center rounded-2xl ${
                  urgent(current.phraseId)
                    ? 'bg-[#C2410C] text-white'
                    : 'bg-teal/10 text-teal'
                }`}
              >
                <Icon className="size-8" />
              </span>
              <p className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-navy">
                {current.text}
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-4 py-1">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-navy/8 text-navy">
              <Hand className="size-8" />
            </span>
            <div>
              <p className="text-xl font-bold text-navy">Sign to begin</p>
              <p className="text-muted">Your signs will appear on staff&apos;s screen.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
