import phrasesData from '@/data/phrases.json'
import type { Lang, Phrase, SignResult } from './types'
import { speakNatural } from '../voice'

export const phrases = phrasesData as Phrase[]

// Camera mock only cycles patient phrases — staff phrases are voice→sign, not signs
const patientPhrases = phrases.filter(p => p.role === 'patient')

export async function startCamera(
  _video: HTMLVideoElement,
  lang: Lang,
  onResult: (r: SignResult | null) => void,
): Promise<() => void> {
  let i = 0
  const id = setInterval(() => {
    if (i % 3 === 2) { onResult(null); i++; return }
    const p = patientPhrases[i % patientPhrases.length]
    onResult({ phraseId: p.id, text: p.text[lang], confidence: 0.85 + Math.random() * 0.14 })
    i++
  }, 2000)
  return () => clearInterval(id)
}

export function speak(text: string, lang: Lang): void {
  speakNatural(text, lang)
}

/* eslint-disable @typescript-eslint/no-unused-vars */
export function listen(
  _lang: Lang,
  _onPhrase: (p: Phrase | null, heard: string) => void,
  _onError?: (reason: 'denied' | 'failed') => void,
): () => void {
  return () => {}
}
/* eslint-enable @typescript-eslint/no-unused-vars */
