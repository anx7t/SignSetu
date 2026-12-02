'use client'
import { useState } from 'react'
import { RotateCcw } from 'lucide-react'
import type { Lang, Phrase } from '@/lib/engine'
import { phraseIcon, urgent } from '@/lib/phraseMeta'

// Shows the sign clip for a phrase; falls back to a picture card when the clip is missing or fails.
// Give it key={phrase.id} so the fallback resets per phrase.
export function SignCard({ phrase, lang, compact = false, media }: { phrase: Phrase; lang: Lang; compact?: boolean; media?: string }) {
  const [clipOk, setClipOk] = useState(Boolean(phrase.clip))
  // Engine gives a bare file name ("fever.mp4") that lives in /public/clips/.
  const src = /^(\/|https?:)/.test(phrase.clip) ? phrase.clip : `/clips/${phrase.clip}`
  const [replay, setReplay] = useState(0)
  const Icon = phraseIcon(phrase.id)
  const red = urgent(phrase.id)

  return (
    <div className="overflow-hidden rounded-[1.75rem] bg-white shadow-soft">
      <div className={`relative grid place-items-center ${media ?? (compact ? 'aspect-[4/3]' : 'aspect-square')} ${red ? 'bg-[#C2410C]/10' : 'bg-teal/10'}`}>
        {clipOk ? (
          <>
            <video key={replay} src={src} autoPlay muted playsInline loop onError={() => setClipOk(false)} className="size-full object-cover" />
            <button onClick={() => setReplay((n) => n + 1)} aria-label="Replay sign"
              className="absolute bottom-3 right-3 grid size-11 place-items-center rounded-full bg-white/90 text-navy shadow-soft">
              <RotateCcw className="size-5" />
            </button>
          </>
        ) : (
          <>
            <span className="absolute inset-6 rounded-[1.5rem] border-2 border-dashed border-navy/10" />
            <Icon className={`${compact ? 'size-20' : 'size-28'} ${red ? 'text-[#C2410C]' : 'text-teal'}`} strokeWidth={1.5} />
            <span className="absolute left-4 top-4 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-muted">Sign clip coming soon</span>
          </>
        )}
      </div>
      <div className="p-5">
        <p className={`${compact ? 'text-xl' : 'text-[1.75rem]'} font-extrabold leading-tight tracking-tight text-navy`}>{phrase.text[lang]}</p>
        {lang !== 'en' && <p className="mt-1 text-muted">{phrase.text.en}</p>}
      </div>
    </div>
  )
}
