import { supabase } from './supabase'

// Alphabet without visually ambiguous chars (0/O, 1/I/L)
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ'

export function genCode(): string {
  return Array.from({ length: 5 }, () =>
    ALPHA[Math.floor(Math.random() * ALPHA.length)],
  ).join('')
}

export function getRoomChannel(code: string) {
  return supabase.channel(`signsetu:${code}`, {
    config: { broadcast: { self: false } },
  })
}
