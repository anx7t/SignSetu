import type { Lang, Phrase, SignResult } from './types'
import { speak, listen } from './voice'
import phrasesData from '@/data/phrases.json'

export const phrases = phrasesData as Phrase[]

export async function startCamera(
  video: HTMLVideoElement,
  lang: Lang,
  onResult: (r: SignResult | null) => void,
): Promise<() => void> {
  const [{ startCameraStream }, { createClassifier }] = await Promise.all([
    import('./camera'),
    import('./recognizer'),
  ])
  const classify = createClassifier()
  return startCameraStream(video, (frame) => {
    onResult(frame ? classify(frame, lang) : null)
  })
}

export { speak, listen }
