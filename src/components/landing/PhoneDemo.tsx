'use client'
import { useEffect, useState } from 'react'
import { Hand, Mic, Volume2 } from 'lucide-react'
import { phrases } from '@/lib/engine'
import { phraseIcon } from '@/lib/phraseMeta'

// Real phrases from the engine, so the website never shows a sentence the app can't do.
const script = [['need_doctor', 96], ['staff_show_id', 0], ['fever', 93], ['staff_sit_wait', 0]].flatMap(([id, conf]) => {
  const p = phrases.find((x) => x.id === id)
  return p ? [{ who: p.role, text: p.text.en, Icon: phraseIcon(p.id), conf }] : []
})

export function PhoneDemo() {
  const [i, setI] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % script.length), 3400)
    return () => clearInterval(t)
  }, [])
  const s = script[i]
  const patient = s.who === 'patient'

  return (
    <div className="relative mx-auto w-[290px] sm:w-[310px]">
      <div className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(16_163_154/0.18),transparent)]" />
      <div className="rounded-[2.75rem] bg-navy-deep p-2.5 shadow-lift">
        <div className="overflow-hidden rounded-[2.2rem] bg-cream">
          <div className="tricolour h-1" />
          <div className="flex items-center justify-between px-5 pb-2 pt-3 text-[11px] font-semibold text-muted">
            <span>OPD · Counter 3</span>
            <span className="rounded-full bg-navy/8 px-2 py-0.5 text-navy">EN</span>
          </div>

          {/* Stage */}
          <div className="relative mx-3 h-[230px] overflow-hidden rounded-3xl bg-gradient-to-b from-[#243577] to-navy-deep">
            {patient ? (
              <>
                <div className="absolute inset-x-8 top-6 bottom-12 rounded-[1.75rem] border-2 border-dashed border-cream/50" />
                <div className="absolute inset-x-8 top-6 h-0.5 bg-teal/80 shadow-[0_0_12px_2px_rgb(16_163_154/0.7)] animate-scan" />
                <Hand className="absolute left-1/2 top-[42%] size-20 -translate-x-1/2 -translate-y-1/2 text-cream/90" strokeWidth={1.25} />
                <span className="absolute bottom-3 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-leaf px-3 py-1 text-xs font-semibold text-white">
                  <span className="size-1.5 rounded-full bg-white" /> Sign detected
                </span>
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-4">
                <span className="relative grid size-20 place-items-center">
                  <span className="absolute inset-0 rounded-full bg-saffron/40 animate-pulse-ring" />
                  <span className="relative grid size-20 place-items-center rounded-full bg-saffron text-navy">
                    <Mic className="size-9" />
                  </span>
                </span>
                <span className="text-xs font-semibold tracking-wide text-cream/80">Staff speaking…</span>
              </div>
            )}
          </div>

          {/* Result card */}
          <div key={i} className="animate-rise m-3 rounded-3xl bg-white p-4 shadow-soft">
            <div className="mb-2 flex items-center justify-between">
              <span className={`text-[11px] font-bold uppercase tracking-wider ${patient ? 'text-teal' : 'text-saffron'}`}>
                {patient ? 'Patient signed' : 'Staff said'}
              </span>
              {patient && <span className="text-[11px] font-semibold text-muted">{s.conf}% sure</span>}
            </div>
            <div className="flex items-center gap-3">
              <span className={`grid size-12 shrink-0 place-items-center rounded-2xl ${patient ? 'bg-teal/10 text-teal' : 'bg-saffron/15 text-[#B8600F]'}`}>
                <s.Icon className="size-6" />
              </span>
              <p className="text-lg font-bold leading-snug text-navy">{s.text}</p>
            </div>
            <div className="mt-3 flex items-center gap-2 text-xs font-semibold text-muted">
              {patient ? (<><Volume2 className="size-4 text-navy" /> Speaking aloud</>) : (<><Hand className="size-4 text-navy" /> Showing sign clip</>)}
            </div>
          </div>
          <div className="flex justify-center gap-1.5 pb-4">
            {script.map((_, n) => (
              <span key={n} className={`h-1.5 rounded-full transition-all ${n === i ? 'w-5 bg-navy' : 'w-1.5 bg-navy/20'}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
