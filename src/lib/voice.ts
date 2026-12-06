// Natural-sounding speech for SignSetu. Picks the best installed voice per language instead of the
// browser default, speaks a little slower for a noisy counter, and falls back to an offline voice
// if a cloud voice fails (no internet). Ankit: call speakNatural() from the real engine's speak().
import { useEffect, useState } from 'react'
import type { Lang } from '@/lib/engine'
import phrasesData from '@/data/phrases.json'

// Real recorded/neural voice clips live at /voice/<lang>/<phrase-id>.mp3. If a clip is missing
// (or the text isn't a known phrase) we fall back to the browser's built-in voice below.
const clipFor = (text: string, lang: Lang) => {
  const p = (phrasesData as { id: string; text: Record<Lang, string> }[]).find((x) => x.text[lang] === text)
  return p ? `/voice/${lang}/${p.id}.mp3` : null
}
let current: HTMLAudioElement | null = null

const LOCALE: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
const RATE = 0.92 // slightly slower than default: clearer for staff in a busy OPD

let voices: SpeechSynthesisVoice[] = []
const synth = () => (typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null)

function load() {
  const s = synth()
  if (!s) return
  voices = s.getVoices()
  s.addEventListener?.('voiceschanged', () => { voices = s.getVoices() })
}
load()

// Higher = more natural. Indian locale beats other accents; neural/Google voices beat robotic ones.
function score(v: SpeechSynthesisVoice, lang: Lang) {
  const want = LOCALE[lang].toLowerCase()
  const have = v.lang.replace('_', '-').toLowerCase()
  if (!have.startsWith(want.slice(0, 2))) return -1
  const n = v.name.toLowerCase()
  let s = have === want ? 50 : 10
  if (/natural|neural|premium|enhanced|wavenet/.test(n)) s += 40
  if (/google/.test(n)) s += 25
  if (/microsoft|samsung/.test(n)) s += 15
  if (/compact|espeak|eloquence/.test(n)) s -= 30
  return s
}

function best(lang: Lang, offlineOnly = false) {
  if (!voices.length) voices = synth()?.getVoices() ?? []
  return voices
    .filter((v) => !offlineOnly || v.localService)
    .map((v) => [score(v, lang), v] as const)
    .filter(([s]) => s >= 0)
    .sort((a, b) => b[0] - a[0])[0]?.[1]
}

/** True if this device has any voice for the language (Bengali is often missing on cheap phones). */
export const hasVoice = (lang: Lang) => Boolean(best(lang))

export function speakNatural(text: string, lang: Lang) {
  if (!text) return
  current?.pause()
  const url = typeof Audio !== 'undefined' ? clipFor(text, lang) : null
  if (url) {
    const a = new Audio(url)
    current = a
    a.play().catch(() => speakBrowser(text, lang))
    return
  }
  speakBrowser(text, lang)
}

function speakBrowser(text: string, lang: Lang) {
  const s = synth()
  if (!s) return
  const say = (voice?: SpeechSynthesisVoice) => {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = voice?.lang ?? LOCALE[lang]
    if (voice) u.voice = voice
    u.rate = RATE
    u.onerror = (e) => {
      // Cloud voice failed (offline): retry once with an on-device voice.
      if (voice && !voice.localService && e.error !== 'interrupted' && e.error !== 'canceled') say(best(lang, true))
    }
    s.speak(u)
  }
  s.cancel()
  s.resume() // Chrome sometimes leaves the queue paused
  say(best(lang))
}

/** Re-checks when the browser finishes loading its voice list (it loads late on Android). */
export function useHasVoice(lang: Lang) {
  const [ok, setOk] = useState(true)
  useEffect(() => {
    const s = synth()
    if (!s) return setOk(false)
    const check = () => { if (s.getVoices().length) setOk(hasVoice(lang)) }
    check()
    s.addEventListener('voiceschanged', check)
    return () => s.removeEventListener('voiceschanged', check)
  }, [lang])
  return ok
}
