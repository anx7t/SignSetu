import Link from 'next/link'
import { Hand, Mic, Smartphone } from 'lucide-react'
import { Logo, Tricolour } from '@/components/brand/Logo'

// Shared phone-shaped shell for all app screens. On wide screens the phone column stays centred
// and the empty sides carry brand + guidance (fixed, so they never affect the app's own layout).
const tips = [
  { Icon: Smartphone, text: 'Prop the phone up facing the citizen.' },
  { Icon: Hand, text: 'Signs appear as large text and are spoken aloud.' },
  { Icon: Mic, text: 'Staff just talk: the matching sign clip shows.' },
]

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-cream">
      <Tricolour />
      <aside className="fixed inset-y-0 left-0 hidden w-[calc((100vw-28rem)/2)] flex-col justify-between p-10 lg:flex xl:p-14">
        <Link href="/" aria-label="SignSetu home"><Logo /></Link>
        <div>
          <p className="text-3xl font-extrabold leading-tight tracking-tight text-navy xl:text-4xl">Every sign heard.<br />Every word <span className="text-gradient">seen.</span></p>
          <p className="mt-4 max-w-xs text-muted">A two-way Indian Sign Language interpreter for public service counters.</p>
        </div>
        <p className="text-sm text-muted">Design for Bharat 2026</p>
      </aside>
      <aside className="fixed inset-y-0 right-0 hidden w-[calc((100vw-28rem)/2)] flex-col justify-center p-10 lg:flex xl:p-14">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal">Built for a phone</p>
        <ul className="mt-5 max-w-xs space-y-4">
          {tips.map(({ Icon, text }) => (
            <li key={text} className="flex items-start gap-3 text-[15px] leading-snug text-ink">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-navy text-cream"><Icon className="size-4" /></span>
              <span className="pt-1.5">{text}</span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/qr.svg" alt="QR code to open SignSetu on a phone" width={96} height={96} className="size-24 rounded-2xl bg-white p-1.5 shadow-soft" />
          <p className="max-w-[10rem] text-sm font-semibold text-navy">Scan to open this on your phone</p>
        </div>
      </aside>
      <div className="mx-auto flex min-h-[calc(100dvh-4px)] max-w-md flex-col lg:border-x lg:border-navy/[0.06] lg:bg-cream lg:shadow-[0_0_80px_-30px_rgb(27_42_107/0.25)]">{children}</div>
    </div>
  )
}
