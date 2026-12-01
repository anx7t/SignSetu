export type Lang = 'en' | 'hi' | 'bn'
export type PhraseRole = 'patient' | 'staff'
export type Phrase = { id: string; text: Record<Lang, string>; clip: string; role: PhraseRole }
export type SignResult = { phraseId: string; text: string; confidence: number }
