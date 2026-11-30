// PLACEHOLDER — shared contract from Ankit. Do not change; his repo replaces this folder.
export type Lang = 'en' | 'hi' | 'bn'
export type Phrase = { id: string; text: Record<Lang, string>; clip: string }
export type SignResult = { phraseId: string; text: string; confidence: number }
