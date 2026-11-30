import type { LucideIcon } from 'lucide-react'

// Full-screen friendly state: permission denied, no camera, etc.
export function StateScreen({ Icon, tone = 'saffron', title, body, steps, children }: {
  Icon: LucideIcon; tone?: 'saffron' | 'teal'; title: string; body: string; steps?: string[]; children?: React.ReactNode
}) {
  return (
    <div className="animate-rise flex flex-1 flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-16">
      <span className={`grid size-20 place-items-center rounded-[1.75rem] ${tone === 'saffron' ? 'bg-saffron/15 text-[#B8600F]' : 'bg-teal/10 text-teal'}`}>
        <Icon className="size-10" />
      </span>
      <h1 className="mt-7 text-[2rem] font-extrabold leading-tight tracking-tight text-navy">{title}</h1>
      <p className="mt-3 text-lg leading-relaxed text-muted">{body}</p>
      {steps && (
        <ol className="mt-7 space-y-3">
          {steps.map((s, i) => (
            <li key={s} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-soft">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-cream">{i + 1}</span>
              <span className="text-[17px] font-medium text-ink">{s}</span>
            </li>
          ))}
        </ol>
      )}
      <div className="mt-auto flex flex-col gap-3 pt-10">{children}</div>
    </div>
  )
}
