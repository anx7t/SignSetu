'use client'
import { use, useEffect, useRef, useState } from 'react'
import { Send, Volume2, Copy, Check } from 'lucide-react'
import { speak } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { getRoomChannel } from '@/lib/room'
import type { RealtimeChannel } from '@supabase/supabase-js'
import type { Lang } from '@/lib/engine'
import phrasesData from '@/data/phrases.json'

type IncomingSign = { phraseId: string; text: string; confidence: number; ts: number }
type Phrase = { id: string; role: string; text: Record<string, string> }

const ALL_PHRASES = phrasesData as Phrase[]
const STAFF_PHRASES = ALL_PHRASES.filter((p) => p.role === 'staff')

// Find a phraseId whose text matches the typed reply (any language, case-insensitive)
function matchPhrase(input: string): string | undefined {
  const q = input.trim().toLowerCase()
  return ALL_PHRASES.find((p) =>
    Object.values(p.text).some((t) => t.toLowerCase().includes(q) || q.includes(t.toLowerCase()))
  )?.id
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
  const [copied, setCopied] = useState(false)

  useEffect(() => { setOrigin(window.location.origin) }, [])

  useEffect(() => {
    const ch = getRoomChannel(code)
    channelRef.current = ch
    ch
      .on('broadcast', { event: 'sign' }, ({ payload }) => {
        setSigns((prev) =>
          [{ phraseId: payload.phraseId as string, text: payload.text as string, confidence: payload.confidence as number, ts: Date.now() }, ...prev].slice(0, 20),
        )
        speak(payload.text as string, lang)
      })
      .subscribe((status) => { if (status === 'SUBSCRIBED') setConnected(true) })
    return () => { ch.unsubscribe() }
  }, [code, lang])

  function broadcast(text: string, phraseId?: string) {
    channelRef.current?.send({
      type: 'broadcast',
      event: 'reply',
      payload: { text, phraseId: phraseId ?? null },
    })
  }

  function sendReply() {
    const text = reply.trim()
    if (!text) return
    broadcast(text, matchPhrase(text))
    setReply('')
  }

  function sendPhrase(p: Phrase) {
    const text = (p.text as Record<string, string>)[lang] ?? p.text['en']
    broadcast(text, p.id)
    speak(text, lang)
  }

  function copyLink() {
    if (!patientUrl) return
    navigator.clipboard.writeText(patientUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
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
        <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${connected ? 'bg-leaf/15 text-leaf' : 'bg-sand text-muted'}`}>
          <span className={`size-2 rounded-full ${connected ? 'bg-leaf animate-pulse' : 'bg-muted'}`} />
          {connected ? 'Live' : 'Connecting…'}
        </span>
      </header>

      {/* Patient link */}
      {patientUrl && (
        <div className="mx-5 rounded-2xl bg-white px-5 py-4 shadow-soft">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Patient opens this on their laptop</p>
          <div className="flex items-center gap-3">
            <p className="flex-1 truncate font-mono text-sm font-semibold text-navy">{patientUrl}</p>
            <button onClick={copyLink} className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-bold transition-colors ${copied ? 'bg-leaf/15 text-leaf' : 'bg-navy/8 text-navy active:bg-navy/15'}`}>
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
      )}

      {/* Latest sign from patient */}
      <div className="mx-5 mt-4 flex min-h-[120px] items-center rounded-2xl bg-navy px-5 py-6 shadow-lift">
        {latest ? (
          <div className="animate-rise w-full">
            <p className="text-xs font-bold uppercase tracking-wider text-white/50">Patient signed</p>
            <p className="mt-2 text-4xl font-extrabold leading-tight text-white">{latest.text}</p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-sm text-white/50">{Math.round(latest.confidence * 100)}% sure</p>
              <button onClick={() => speak(latest.text, lang)} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-white active:bg-white/20">
                <Volume2 className="size-3.5" /> Speak
              </button>
            </div>
          </div>
        ) : (
          <p className="font-semibold text-white/40">Waiting for patient to sign…</p>
        )}
      </div>

      {/* Sign history */}
      {signs.length > 1 && (
        <div className="mx-5 mt-3 flex flex-wrap gap-2">
          {signs.slice(1).map((s, i) => (
            <button key={i} onClick={() => speak(s.text, lang)} className="flex h-10 items-center rounded-full border border-navy/10 bg-white px-4 text-sm font-medium text-ink active:bg-sand">
              {s.text}
            </button>
          ))}
        </div>
      )}

      {/* Staff quick-reply phrases — these send a sign animation to patient */}
      <div className="mx-5 mt-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Reply in sign language</p>
        <div className="flex flex-col gap-2">
          {STAFF_PHRASES.map((p) => (
            <button
              key={p.id}
              onClick={() => sendPhrase(p)}
              className="flex h-12 items-center rounded-2xl bg-teal/10 px-4 text-left text-sm font-semibold text-teal active:bg-teal/20"
            >
              {(p.text as Record<string, string>)[lang] ?? p.text['en']}
            </button>
          ))}
        </div>
      </div>

      {/* Free-text reply */}
      <div className="mx-5 mt-4 flex gap-3 pb-8">
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendReply()}
          placeholder="Or type a custom reply…"
          className="flex-1 rounded-full border border-navy/15 bg-white px-5 py-3 text-sm font-medium text-navy placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal"
        />
        <button onClick={sendReply} disabled={!reply.trim()} className="flex size-12 shrink-0 items-center justify-center rounded-full bg-navy text-cream disabled:opacity-40 active:scale-[0.98]">
          <Send className="size-5" />
        </button>
      </div>
    </div>
  )
}
