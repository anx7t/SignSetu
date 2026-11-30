import type { Lang, Phrase } from './types'
import phrasesData from '@/data/phrases.json'

export function speak(text: string, lang: Lang): void {
  if (typeof window === 'undefined') return
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'bn-IN'
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

const LANG_CODE: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }
// Fraction of phrase words that must appear in transcript to count as a match
const MATCH_THRESHOLD = 0.4

function tokenise(s: string): string[] {
  // Strip punctuation (unicode-aware), lowercase, split on whitespace
  return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').split(/\s+/).filter(Boolean)
}

function phraseScore(heardTokens: string[], phraseTokens: string[]): number {
  if (!phraseTokens.length) return 0
  const pSet = new Set(phraseTokens)
  return heardTokens.filter(w => pSet.has(w)).length / phraseTokens.length
}

function matchPhrase(transcript: string, lang: Lang): Phrase | null {
  const heard = tokenise(transcript)
  if (!heard.length) return null

  let best: Phrase | null = null
  let bestScore = MATCH_THRESHOLD

  for (const p of phrasesData as Phrase[]) {
    const s = phraseScore(heard, tokenise(p.text[lang]))
    if (s > bestScore) { bestScore = s; best = p }
  }

  return best
}

export function listen(
  lang: Lang,
  onPhrase: (p: Phrase | null, heard: string) => void,
): () => void {
  if (typeof window === 'undefined') return () => {}

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const SR = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition
  if (!SR) return () => {}

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rec: any = new SR()
  rec.lang = LANG_CODE[lang]
  rec.continuous = true
  rec.interimResults = false

  let active = true

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rec.onresult = (e: any) => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (!e.results[i].isFinal) continue
      const transcript = (e.results[i][0].transcript as string).trim()
      onPhrase(matchPhrase(transcript, lang), transcript)
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rec.onerror = (e: any) => {
    // Transient errors — let onend restart
    if (e.error === 'no-speech' || e.error === 'audio-capture') return
    active = false
  }

  // SpeechRecognition auto-stops; restart until caller calls stop()
  rec.onend = () => { if (active) rec.start() }

  rec.start()
  return () => { active = false; rec.stop() }
}
