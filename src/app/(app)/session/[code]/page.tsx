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
type Message = { id: string; sender: 'patient' | 'staff'; text: string; ts: number }

function uid() { return Math.random().toString(36).slice(2) }

export default function PatientSession({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [{ lang }, , ready] = useSession()
  useWakeLock()

  const video = useRef<HTMLVideoElement>(null)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('loading')
  const [current, setCurrent] = useState<SignResult | null>(null)
  const [replyPhraseId, setReplyPhraseId] = useState<string | null>(null)
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const avatarTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [attempt, setAttempt] = useState(0)
  const [messages, setMessages] = useState<Message[]>([])

  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  useEffect(() => {
    const ch = getRoomChannel(code)
    channelRef.current = ch
    ch
      .on('broadcast', { event: 'reply' }, ({ payload }) => {
        setMessages(prev => [...prev, {
          id: uid(), sender: 'staff', text: payload.text as string, ts: Date.now(),
        }])
        speak(payload.text as string, lang)
        if (payload.phraseId) {
          setReplyPhraseId(payload.phraseId as string)
          if (replyTimer.current) clearTimeout(replyTimer.current)
          replyTimer.current = setTimeout(() => setReplyPhraseId(null), 5000)
        }
      })
      .subscribe()
    return () => { ch.unsubscribe() }
  }, [code, lang])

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
      if (avatarTimer.current) clearTimeout(avatarTimer.current)
      avatarTimer.current = setTimeout(() => setCurrent(null), 4000)
      setMessages(prev => [...prev, { id: uid(), sender: 'patient', text: r.text, ts: Date.now() }])
      channelRef.current?.send({
        type: 'broadcast', event: 'sign',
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
          name === 'NotAllowedError' || name === 'SecurityError' ? 'denied'
            : CAMERA_ERRORS.includes(name) ? 'nocamera'
            : 'engine',
        )
      })

    return () => { dead = true; stop?.() }
  }, [ready, lang, attempt])

  const retry = () => setAttempt((n) => n + 1)

  if (status === 'denied')
    return (
      <StateScreen Icon={CameraOff} title="Camera is blocked" body="SignSetu needs the camera to read signs."
        steps={['Tap the lock icon next to the web address', 'Set Camera to Allow', 'Come back and tap Try again']}>
        <button onClick={retry} className="flex h-16 w-full items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy">
          <RotateCcw className="size-5" /> Try again
        </button>
      </StateScreen>
    )
  if (status === 'nocamera')
    return (
      <StateScreen Icon={CameraOff} title="No camera found" body="Close other apps using the camera, then try again.">
        <button onClick={retry} className="flex h-16 w-full items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy">
          <RotateCcw className="size-5" /> Try again
        </button>
      </StateScreen>
    )
  if (status === 'engine')
    return (
      <StateScreen Icon={WifiOff} title="Sign reader didn't load" body="The hand-reading model couldn't load. Try again.">
        <button onClick={retry} className="flex h-16 w-full items-center justify-center gap-2.5 rounded-full bg-saffron text-lg font-bold text-navy">
          <RotateCcw className="size-5" /> Try again
        </button>
      </StateScreen>
    )
  if (status === 'insecure')
    return <StateScreen Icon={Lock} title="Open with https" body="Open SignSetu from its https link to allow camera access." />

  const Icon = current ? phraseIcon(current.phraseId) : Hand

  return (
    <div className="fixed inset-0 overflow-hidden bg-navy-deep">
      {/* Full-screen camera */}
      <video ref={video} playsInline muted autoPlay className="absolute inset-0 size-full -scale-x-100 object-cover" />

      {/* Top bar */}
      <div className="relative">
        <div className="tricolour h-1" />
        <div className="flex justify-center pt-3">
          <span className="rounded-full bg-white/15 px-4 py-2 text-sm font-bold tracking-widest text-white backdrop-blur-md">
            Room {code}
          </span>
        </div>
      </div>

      {/* Staff sign avatar (overlay) */}
      {replyPhraseId && (
        <div className="pointer-events-none absolute bottom-[58%] right-3 flex flex-col items-center gap-1.5">
          <div className="animate-rise rounded-2xl ring-2 ring-cyan-400/50 overflow-hidden shadow-[0_0_30px_rgba(0,200,240,0.35)]">
            <SignAvatar phraseId={replyPhraseId} size={320} />
          </div>
          <span className="rounded-full bg-cyan-400/20 border border-cyan-400/50 px-2.5 py-0.5 text-[11px] font-bold text-cyan-300 backdrop-blur-sm">
            Staff reply
          </span>
        </div>
      )}

      {/* Loading spinner */}
      {status === 'loading' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="size-10 animate-spin rounded-full border-4 border-white/25 border-t-saffron" />
        </div>
      )}

      {/* Current sign indicator (floating above sheet) */}
      {current && (
        <div className="absolute bottom-[52%] left-4 right-4">
          <div className={`animate-rise flex items-center gap-3 rounded-2xl px-4 py-3 backdrop-blur-md ${
            urgent(current.phraseId) ? 'bg-orange-600/80' : 'bg-teal/80'
          }`}>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/20">
              <Icon className="size-5 text-white" />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                {urgent(current.phraseId) ? 'Urgent · You signed' : 'You signed'}
              </p>
              <p className="text-lg font-extrabold text-white leading-tight">{current.text}</p>
            </div>
          </div>
        </div>
      )}

      {/* Bottom sheet — conversation history */}
      <div className="absolute inset-x-0 bottom-0 flex flex-col rounded-t-[2rem] bg-cream shadow-lift" style={{ maxHeight: '50vh' }}>
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1 shrink-0">
          <div className="h-1 w-10 rounded-full bg-navy/20" />
        </div>

        {/* Thread */}
        <div ref={threadRef} className="flex-1 overflow-y-auto px-4 py-2 space-y-2">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-6">
              <Hand className="size-7 text-muted" />
              <p className="text-sm text-muted text-center">Sign to begin — your signs will appear here</p>
            </div>
          ) : (
            messages.map(msg => (
              <div key={msg.id} className={`flex ${msg.sender === 'patient' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[78%] rounded-2xl px-3 py-2 ${
                  msg.sender === 'patient'
                    ? 'bg-teal/15 text-teal rounded-tr-sm'
                    : 'bg-navy text-white rounded-tl-sm'
                }`}>
                  <p className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${
                    msg.sender === 'patient' ? 'text-teal/60' : 'text-white/50'
                  }`}>
                    {msg.sender === 'patient' ? 'You signed' : 'Staff replied'}
                  </p>
                  <p className="text-sm font-semibold leading-snug">{msg.text}</p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Safe area padding */}
        <div className="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))]" />
      </div>
    </div>
  )
}
