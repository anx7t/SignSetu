'use client'
import { use, useEffect, useRef, useState } from 'react'
import { Send, Copy, Check, QrCode, ChevronDown } from 'lucide-react'
import QRCode from 'react-qr-code'
import { speak } from '@/lib/engine'
import { useSession } from '@/lib/session'
import { getRoomChannel } from '@/lib/room'
import type { RealtimeChannel } from '@supabase/supabase-js'
import phrasesData from '@/data/phrases.json'

type Message = { id: string; sender: 'patient' | 'staff'; text: string }
type Phrase = { id: string; role: string; text: Record<string, string> }

const ALL_PHRASES = phrasesData as Phrase[]
const STAFF_PHRASES = ALL_PHRASES.filter((p) => p.role === 'staff')

function matchPhrase(input: string): string | undefined {
  const q = input.trim().toLowerCase()
  return ALL_PHRASES.find((p) =>
    Object.values(p.text).some((t) => t.toLowerCase().includes(q) || q.includes(t.toLowerCase()))
  )?.id
}

function uid() { return Math.random().toString(36).slice(2) }

export default function StaffSession({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params)
  const [{ lang }] = useSession()

  const channelRef = useRef<RealtimeChannel | null>(null)
  const threadRef = useRef<HTMLDivElement>(null)
  const [connected, setConnected] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [reply, setReply] = useState('')
  const [patientUrl, setPatientUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [showQr, setShowQr] = useState(true)

  useEffect(() => {
    setPatientUrl(window.location.href.replace(/\/staff$/, ''))
  }, [])

  useEffect(() => {
    const ch = getRoomChannel(code)
    channelRef.current = ch
    ch
      .on('broadcast', { event: 'sign' }, ({ payload }) => {
        setMessages(prev => {
          if (prev.length === 0) setShowQr(false)   // hide QR once patient joins
          return [...prev, { id: uid(), sender: 'patient', text: payload.text as string }]
        })
        speak(payload.text as string, lang)
      })
      .subscribe((status) => { if (status === 'SUBSCRIBED') setConnected(true) })
    return () => { ch.unsubscribe() }
  }, [code, lang])

  // Keep thread scrolled to the latest message
  useEffect(() => {
    const el = threadRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  function broadcast(text: string, phraseId?: string) {
    channelRef.current?.send({
      type: 'broadcast', event: 'reply',
      payload: { text, phraseId: phraseId ?? null },
    })
  }

  function sendReply() {
    const text = reply.trim()
    if (!text) return
    broadcast(text, matchPhrase(text))
    setMessages(prev => [...prev, { id: uid(), sender: 'staff', text }])
    setReply('')
  }

  function sendPhrase(p: Phrase) {
    const text = (p.text as Record<string, string>)[lang] ?? p.text['en']
    broadcast(text, p.id)
    speak(text, lang)
    setMessages(prev => [...prev, { id: uid(), sender: 'staff', text }])
  }

  function copyLink() {
    if (!patientUrl) return
    navigator.clipboard.writeText(patientUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex h-dvh flex-col bg-cream overflow-hidden">
      <div className="tricolour h-1 shrink-0" />

      {/* Header */}
      <header className="flex shrink-0 items-center justify-between px-5 py-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">Room code</p>
          <p className="text-2xl font-extrabold tracking-widest text-navy">{code}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ${connected ? 'bg-leaf/15 text-leaf' : 'bg-sand text-muted'}`}>
            <span className={`size-2 rounded-full ${connected ? 'bg-leaf animate-pulse' : 'bg-muted'}`} />
            {connected ? 'Live' : 'Connecting…'}
          </span>
          {!showQr && (
            <button
              onClick={() => setShowQr(true)}
              className="flex items-center gap-1.5 rounded-full bg-navy/8 px-3 py-1.5 text-xs font-bold text-navy active:bg-navy/15"
            >
              <QrCode className="size-3.5" /> QR
            </button>
          )}
        </div>
      </header>

      {/* QR panel — auto-hides when patient sends first sign */}
      {showQr && patientUrl && (
        <div className="mx-5 mb-2 shrink-0 rounded-2xl bg-white px-5 py-4 shadow-soft">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Patient scans to join</p>
            <div className="flex items-center gap-2">
              <button onClick={copyLink} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${copied ? 'bg-leaf/15 text-leaf' : 'bg-navy/8 text-navy active:bg-navy/15'}`}>
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button onClick={() => setShowQr(false)} className="flex size-7 items-center justify-center rounded-full bg-navy/8 text-navy active:bg-navy/15">
                <ChevronDown className="size-4" />
              </button>
            </div>
          </div>
          <div className="flex justify-center">
            <QRCode value={patientUrl} size={150} />
          </div>
        </div>
      )}

      {/* Conversation thread */}
      <div ref={threadRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <p className="text-center text-sm text-muted leading-relaxed">
              Show the QR code to the patient.<br />The conversation will appear here.
            </p>
          </div>
        ) : (
          messages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'staff' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl ${
                msg.sender === 'patient'
                  ? 'bg-navy text-white rounded-tl-sm'
                  : 'bg-teal/15 text-teal rounded-tr-sm'
              }`}>
                <p className={`text-[9px] font-bold uppercase tracking-wider mb-0.5 ${
                  msg.sender === 'patient' ? 'text-white/50' : 'text-teal/60'
                }`}>
                  {msg.sender === 'patient' ? 'Patient' : 'You'}
                </p>
                <p className="text-[15px] font-semibold leading-snug">{msg.text}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick-reply phrases (horizontal scroll) */}
      <div className="shrink-0 border-t border-navy/8 px-5 pt-3 pb-2">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">Reply in sign language</p>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STAFF_PHRASES.map((p) => (
            <button
              key={p.id}
              onClick={() => sendPhrase(p)}
              className="shrink-0 rounded-full bg-teal/10 px-4 py-2 text-sm font-semibold text-teal active:bg-teal/20 whitespace-nowrap"
            >
              {(p.text as Record<string, string>)[lang] ?? p.text['en']}
            </button>
          ))}
        </div>
      </div>

      {/* Free-text reply */}
      <div className="mx-5 mt-2 mb-5 flex shrink-0 gap-3">
        <input
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendReply()}
          placeholder="Or type a custom reply…"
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
