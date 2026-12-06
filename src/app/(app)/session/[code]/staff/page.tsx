'use client'
import { use, useEffect, useRef, useState } from 'react'
import { Send, Volume2 } from 'lucide-react'
import QRCode from 'react-qr-code'
import { speak } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { getRoomChannel } from '@/lib/room'
import type { RealtimeChannel } from '@supabase/supabase-js'

type IncomingSign = {
  phraseId: string
  text: string
  confidence: number
  ts: number
}

export default function StaffSession({
  params,
}: {
  params: Promise<{ code: string }>
}) {
  const { code } = use(params)
  const [{ lang }] = useSession()

  const channelRef = useRef<RealtimeChannel | null>(null)
  const [connected, setConnected] = useState(false)
  const [signs, setSigns] = useState<IncomingSign[]>([])
  const [reply, setReply] = useState('')
  const [origin, setOrigin] = useState('')

  useEffect(() => { setOrigin(window.location.origin) }, [])

  useEffect(() => {
    const ch = getRoomChannel(code)
    channelRef.current = ch
    ch
      .on('broadcast', { event: 'sign' }, ({ payload }) => {
        setSigns((prev) =>
          [
            {
              phraseId: payload.phraseId as string,
              text: payload.text as string,
              confidence: payload.confidence as number,
              ts: Date.now(),
            },
            ...prev,
          ].slice(0, 20),
        )
        speak(payload.text as string, lang)
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') setConnected(true)
      })
    return () => { ch.unsubscribe() }
  }, [code, lang])

  function sendReply() {
    const text = reply.trim()
    if (!text) return
    channelRef.current?.send({
      type: 'broadcast',
      event: 'reply',
      payload: { text },
    })
    setReply('')
  }

  const latest = signs[0]
  const patientUrl = origin ? `${origin}/session/${code}` : ''

  return (
    <div className="min-h-screen bg-cream">
      <div className="tricolour h-1" />

      {/* Header */}
      <header className="flex items-center justify-between px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Room code</p>
          <p className="text-3xl font-extrabold tracking-widest text-navy">{code}</p>
        </div>
        <span
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${
            connected ? 'bg-leaf/15 text-leaf' : 'bg-sand text-muted'
          }`}
        >
          <span
            className={`size-2 rounded-full ${
              connected ? 'bg-leaf animate-pulse' : 'bg-muted'
            }`}
          />
          {connected ? 'Live' : 'Connecting…'}
        </span>
      </header>

      {/* QR — patient scans this */}
      {patientUrl && (
        <div className="mx-5 rounded-2xl bg-white p-5 shadow-soft">
          <p className="mb-3 text-sm font-semibold text-muted">
            Ask patient to scan — opens their signing screen
          </p>
          <div className="flex items-center gap-5">
            <div className="shrink-0 rounded-xl bg-white p-1">
              <QRCode value={patientUrl} size={96} />
            </div>
            <p className="break-all text-xs text-muted">{patientUrl}</p>
          </div>
        </div>
      )}

      {/* Latest sign — prominent */}
      <div className="mx-5 mt-4 flex min-h-[120px] items-center rounded-2xl bg-navy px-5 py-6 shadow-lift">
        {latest ? (
          <div className="animate-rise w-full">
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">
              Patient signed
            </p>
            <p className="mt-2 text-4xl font-extrabold leading-tight text-white">
              {latest.text}
            </p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-sm text-white/50">
                {Math.round(latest.confidence * 100)}% sure
              </p>
              <button
                onClick={() => speak(latest.text, lang)}
                className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-white active:bg-white/20"
              >
                <Volume2 className="size-3.5" /> Speak
              </button>
            </div>
          </div>
        ) : (
          <p className="font-semibold text-white/40">
            Waiting for patient to sign…
          </p>
        )}
      </div>

      {/* Sign history */}
      {signs.length > 1 && (
        <div className="mx-5 mt-3 flex flex-wrap gap-2">
          {signs.slice(1).map((s, i) => (
            <button
              key={i}
              onClick={() => speak(s.text, lang)}
              className="flex h-10 items-center rounded-full border border-navy/10 bg-white px-4 text-sm font-medium text-ink active:bg-sand"
            >
              {s.text}
            </button>
          ))}
        </div>
      )}

      {/* Reply input */}
      <div className="mx-5 mt-4 flex gap-3 pb-6">
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendReply()}
          placeholder="Type a reply to patient…"
          className="flex-1 rounded-full border border-navy/15 bg-white px-5 py-3 text-sm font-medium text-navy placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal"
        />
        <button
          onClick={sendReply}
          disabled={!reply.trim()}
          className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy text-cream disabled:opacity-40 active:scale-[0.98]"
        >
          <Send className="size-5" />
        </button>
      </div>
    </div>
  )
}
