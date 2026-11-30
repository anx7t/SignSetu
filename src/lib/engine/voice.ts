import type { Lang, Phrase } from './types'

export function speak(text: string, lang: Lang): void {
  if (typeof window === 'undefined') return
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang === 'en' ? 'en-IN' : lang === 'hi' ? 'hi-IN' : 'bn-IN'
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(u)
}

// Task 5: SpeechRecognition + fuzzy match to nearest phrase
export function listen(
  _lang: Lang,
  _onPhrase: (p: Phrase | null, heard: string) => void,
): () => void {
  return () => {}
}
