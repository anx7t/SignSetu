import * as mock from './mock'
import * as real from './real'
import type { Lang, Phrase, PhraseRole, SignResult } from './types'

export type { Lang, Phrase, PhraseRole, SignResult }

const eng = process.env.NEXT_PUBLIC_MOCK === '1' ? mock : real

export const startCamera: (
  video: HTMLVideoElement,
  lang: Lang,
  onResult: (r: SignResult | null) => void,
) => Promise<() => void> = eng.startCamera

export const speak: (text: string, lang: Lang) => void = eng.speak

export type ListenError = 'denied' | 'failed'

export const listen: (
  lang: Lang,
  onPhrase: (p: Phrase | null, heard: string) => void,
  onError?: (reason: ListenError) => void,
) => () => void = eng.listen

export const phrases: Phrase[] = eng.phrases
