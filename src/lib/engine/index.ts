// PLACEHOLDER mock engine (Sayan) so UI work can start before Ankit's repo lands.
// Ankit's src/lib/engine replaces this whole folder. UI must only import from '@/lib/engine'.
import type { Lang, Phrase, SignResult } from './types'
export type { Lang, Phrase, SignResult }

const p = (id: string, en: string, hi: string, bn: string): Phrase => ({
  id, text: { en, hi, bn }, clip: `/signs/${id}.mp4`,
})

export const phrases: Phrase[] = [
  p('hello', 'Hello', 'नमस्ते', 'নমস্কার'),
  p('need_doctor', 'I need to see a doctor', 'मुझे डॉक्टर से मिलना है', 'আমি ডাক্তার দেখাতে চাই'),
  p('fever', 'I have a fever', 'मुझे बुखार है', 'আমার জ্বর হয়েছে'),
  p('pain', 'I am in pain', 'मुझे दर्द हो रहा है', 'আমার ব্যথা করছে'),
  p('headache', 'I have a headache', 'मेरे सिर में दर्द है', 'আমার মাথা ব্যথা করছে'),
  p('stomach', 'My stomach hurts', 'मेरे पेट में दर्द है', 'আমার পেটে ব্যথা করছে'),
  p('emergency', 'This is an emergency', 'यह इमरजेंसी है', 'এটা জরুরি অবস্থা'),
  p('token', 'Please give me a token', 'कृपया मुझे टोकन दीजिए', 'আমাকে একটা টোকেন দিন'),
  p('wait_time', 'How long do I wait?', 'कितनी देर इंतज़ार करना होगा?', 'কতক্ষণ অপেক্ষা করতে হবে?'),
  p('medicine', 'Where do I get medicine?', 'दवाई कहाँ मिलेगी?', 'ওষুধ কোথায় পাব?'),
  p('toilet', 'Where is the toilet?', 'शौचालय कहाँ है?', 'শৌচাগার কোথায়?'),
  p('write_down', 'Please write it down', 'कृपया लिखकर बताइए', 'অনুগ্রহ করে লিখে দিন'),
  p('sit_wait', 'Please sit and wait', 'कृपया बैठकर इंतज़ार करें', 'অনুগ্রহ করে বসে অপেক্ষা করুন'),
  p('show_id', 'Please show your ID card', 'कृपया अपना पहचान पत्र दिखाइए', 'অনুগ্রহ করে আপনার পরিচয়পত্র দেখান'),
  p('thank_you', 'Thank you', 'धन्यवाद', 'ধন্যবাদ'),
]

const pick = () => phrases[Math.floor(Math.random() * phrases.length)]

export async function startCamera(video: HTMLVideoElement, lang: Lang, onResult: (r: SignResult | null) => void) {
  const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
  video.srcObject = stream
  await video.play()
  const t = setInterval(() => {
    if (Math.random() < 0.25) return onResult(null)
    const ph = pick()
    onResult({ phraseId: ph.id, text: ph.text[lang], confidence: 0.55 + Math.random() * 0.44 })
  }, 3000)
  return () => { clearInterval(t); stream.getTracks().forEach((tr) => tr.stop()) }
}

const voices: Record<Lang, string> = { en: 'en-IN', hi: 'hi-IN', bn: 'bn-IN' }

export function speak(text: string, lang: Lang) {
  if (typeof speechSynthesis === 'undefined') return
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = voices[lang]
  speechSynthesis.speak(u)
}

export function listen(lang: Lang, onPhrase: (p: Phrase | null, heard: string) => void) {
  const t = setTimeout(() => { const ph = pick(); onPhrase(ph, ph.text[lang]) }, 2200)
  return () => clearTimeout(t)
}
