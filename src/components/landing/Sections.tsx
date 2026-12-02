import Link from 'next/link'
import {
  Play, ArrowRight, Smartphone, Hand, Mic, WifiOff, ShieldCheck, IndianRupee, ArrowLeftRight,
  Hospital, Landmark, Building2, Check, X,
} from 'lucide-react'
import { Logo, Tricolour } from '@/components/brand/Logo'
import { PhoneDemo } from './PhoneDemo'

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'
const eyebrow = 'text-xs font-bold uppercase tracking-[0.16em]'

export function Nav() {
  return (
    <header className="sticky top-0 z-30 bg-cream/85 backdrop-blur-md">
      <Tricolour />
      <nav className={`${wrap} flex h-16 items-center justify-between`}>
        <Link href="/" aria-label="SignSetu home"><Logo /></Link>
        <div className="hidden items-center gap-8 text-sm font-semibold text-muted md:flex">
          <a href="#how" className="hover:text-navy">How it works</a>
          <a href="#opd" className="hover:text-navy">At the OPD</a>
          <a href="#languages" className="hover:text-navy">Languages</a>
        </div>
        <Link href="/setup" className="rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-navy-deep">
          Open app
        </Link>
      </nav>
    </header>
  )
}

export function Hero() {
  return (
    <section className={`${wrap} grid items-center gap-14 pb-20 pt-10 md:grid-cols-[1.15fr_1fr] md:pt-20`}>
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-navy/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy shadow-soft">
          <ArrowLeftRight className="size-3.5 text-teal" /> Indian Sign Language ⇄ Voice, on the phone
        </span>
        <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-6xl md:text-5xl lg:text-[4.1rem]">
          Every sign heard.
          <br />
          Every word <span className="relative whitespace-nowrap text-teal">seen.<Underline /></span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
          SignSetu turns any phone on a hospital, bank or government counter into a live two-way interpreter
          for deaf citizens. No interpreter to book, no waiting, and signs are read even without internet.
        </p>
        <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link href="/setup" className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-saffron px-8 text-lg font-bold text-navy shadow-[0_10px_30px_-10px_rgb(242_140_40/0.8)] transition hover:-translate-y-0.5">
            <Play className="size-5 fill-navy" /> Try the demo
          </Link>
          <a href="#how" className="inline-flex h-14 items-center justify-center gap-2 rounded-full px-6 text-base font-semibold text-navy hover:bg-navy/5">
            How it works <ArrowRight className="size-4" />
          </a>
        </div>
        <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
          {['Signs read offline', 'Runs on low-cost phones', 'English · हिन्दी · বাংলা'].map((t) => (
            <li key={t} className="inline-flex items-center gap-1.5"><Check className="size-4 text-leaf" />{t}</li>
          ))}
        </ul>
      </div>
      <PhoneDemo />
    </section>
  )
}

const Underline = () => (
  <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full sm:-bottom-2 sm:h-3" aria-hidden>
    <path d="M3 9C50 3 150 2 197 7" fill="none" stroke="#F28C28" strokeWidth="5" strokeLinecap="round" />
  </svg>
)

const steps = [
  { Icon: Smartphone, title: 'Place a phone on the counter', body: 'Any Android phone, propped up facing the citizen. Pick the setting and language once.' },
  { Icon: Hand, title: 'The citizen signs', body: 'SignSetu reads the ISL sign and shows it in large text, then speaks it aloud for the staff.' },
  { Icon: Mic, title: 'The staff simply talks', body: 'Their words appear on screen with the matching sign clip, so the reply is seen, not guessed.' },
]

export function Steps() {
  return (
    <section id="how" className="scroll-mt-20 bg-white py-20 sm:py-28">
      <div className={wrap}>
        <p className={`${eyebrow} text-teal`}>How it works</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">One phone. Both directions. Three steps.</h2>
        <ol className="mt-14 grid gap-5 md:grid-cols-3">
          {steps.map(({ Icon, title, body }, i) => (
            <li key={title} className="relative rounded-[1.75rem] border border-navy/8 bg-cream p-7">
              <span className="absolute right-6 top-5 text-6xl font-extrabold text-navy/[0.07]">{i + 1}</span>
              <span className="grid size-14 place-items-center rounded-2xl bg-navy text-cream"><Icon className="size-7" /></span>
              <h3 className="mt-6 text-xl font-bold text-navy">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

const convo = [
  { who: 'Patient', via: 'signs', text: 'I need a doctor' },
  { who: 'Staff', via: 'says', text: 'Please show your ID card' },
  { who: 'Patient', via: 'signs', text: 'I have fever' },
  { who: 'Staff', via: 'says', text: 'Please sit and wait' },
]

export function OpdStory() {
  return (
    <section id="opd" className="scroll-mt-20 py-20 sm:py-28">
      <div className={`${wrap} grid gap-14 md:grid-cols-2 md:items-center`}>
        <div>
          <p className={`${eyebrow} text-saffron`}>First pilot · Hospital OPD</p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">The registration counter, without the guesswork.</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted">
            More than 50 lakh Indians live with a hearing disability (Census 2011), yet almost no OPD counter has an ISL interpreter.
            Symptoms get lost in gestures and scribbled notes.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            SignSetu starts with the 20 sentences that matter most at registration: <strong className="text-navy">15 patient signs and 5 staff replies</strong>.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-navy/8 bg-white p-5">
              <p className="text-sm font-bold text-muted">Today</p>
              {['Pen and paper', 'A relative must come along', 'Symptoms misunderstood'].map((t) => (
                <p key={t} className="mt-2.5 flex items-start gap-2 text-[15px] text-ink"><X className="mt-0.5 size-4 shrink-0 text-[#C2410C]" />{t}</p>
              ))}
            </div>
            <div className="rounded-2xl bg-navy p-5 text-cream">
              <p className="text-sm font-bold text-cream/70">With SignSetu</p>
              {['Signs become speech', 'Speech becomes signs', 'Patient comes alone, with dignity'].map((t) => (
                <p key={t} className="mt-2.5 flex items-start gap-2 text-[15px]"><Check className="mt-0.5 size-4 shrink-0 text-teal" />{t}</p>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-5 shadow-soft sm:p-7">
          <div className="mb-5 flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-bold text-navy"><Hospital className="size-5 text-teal" /> OPD registration · 9:42 am</span>
            <span className="rounded-full bg-leaf/10 px-2.5 py-1 text-xs font-bold text-leaf">On-device</span>
          </div>
          <ul className="space-y-3">
            {convo.map((c, i) => {
              const p = c.who === 'Patient'
              return (
                <li key={i} className={`flex ${p ? '' : 'justify-end'}`}>
                  <div className={`max-w-[82%] rounded-3xl px-5 py-3.5 ${p ? 'rounded-bl-md bg-teal/10' : 'rounded-br-md bg-saffron/15'}`}>
                    <p className={`text-[11px] font-bold uppercase tracking-wider ${p ? 'text-teal' : 'text-[#B8600F]'}`}>
                      {c.who} {c.via} {p ? '→ voice' : '→ sign'}
                    </p>
                    <p className="mt-1 text-lg font-semibold text-navy">{c.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

const benefits = [
  { Icon: WifiOff, title: 'Signs read offline', body: 'Sign reading runs on the phone, so basement OPDs and rural branches work the same. Staff can always tap a ready reply.' },
  { Icon: IndianRupee, title: 'Low-cost phones', body: 'Built for budget Android devices, not tablets or special hardware.' },
  { Icon: ShieldCheck, title: 'Private by design', body: 'Camera video never leaves the phone. Nothing is recorded or stored.' },
  { Icon: ArrowLeftRight, title: 'Truly two-way', body: 'Citizen to staff and staff to citizen, in one conversation.' },
]

export function Benefits() {
  return (
    <section className="bg-navy py-20 text-cream sm:py-28">
      <div className={wrap}>
        <p className={`${eyebrow} text-saffron`}>Why it works on the ground</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-5xl">Made for real Indian counters.</h2>
        <div className="mt-14 grid gap-px overflow-hidden rounded-[1.75rem] bg-cream/10 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ Icon, title, body }) => (
            <div key={title} className="bg-navy p-7">
              <Icon className="size-8 text-teal" strokeWidth={1.75} />
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 leading-relaxed text-cream/70">{body}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          {[[Hospital, 'Hospital OPD'], [Landmark, 'Bank branch'], [Building2, 'Government office']].map(([Icon, label]) => {
            const I = Icon as typeof Hospital
            return (
              <span key={label as string} className="inline-flex items-center gap-2 rounded-full border border-cream/15 px-4 py-2 text-sm font-semibold">
                <I className="size-4 text-saffron" /> {label as string}
              </span>
            )
          })}
        </div>
      </div>
    </section>
  )
}

const langs = [
  // Copied verbatim from src/data/phrases.json (need_doctor, staff_sit_wait).
  { code: 'EN', name: 'English', hello: 'I need a doctor', line: 'Please sit and wait' },
  { code: 'हि', name: 'हिन्दी', hello: 'मुझे डॉक्टर चाहिए', line: 'कृपया बैठकर प्रतीक्षा करें' },
  { code: 'বা', name: 'বাংলা', hello: 'আমার ডাক্তার দরকার', line: 'অনুগ্রহ করে বসুন এবং অপেক্ষা করুন' },
]

export function Languages() {
  return (
    <section id="languages" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <p className={`${eyebrow} text-teal`}>Languages</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight text-navy sm:text-5xl">One sign language. The staff&apos;s own language.</h2>
        <p className="mt-5 max-w-2xl text-lg text-muted">Citizens sign in ISL. Staff hear and speak in English, Hindi or Bengali.</p>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {langs.map((l) => (
            <div key={l.code} className="rounded-[1.75rem] bg-white p-7 shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-navy text-base font-bold text-cream">{l.code}</span>
                <span className="text-sm font-semibold text-muted">{l.name}</span>
              </div>
              <p className="mt-7 text-xs font-bold uppercase tracking-wider text-teal">Patient signs, staff hears</p>
              <p className="mt-1 text-[1.65rem] font-bold leading-tight text-navy">{l.hello}</p>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#B8600F]">Staff says, patient sees</p>
              <p className="mt-1 text-lg text-ink">{l.line}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="bg-navy-deep text-cream">
      <div className={`${wrap} py-16`}>
        <div className="flex flex-col gap-10 md:flex-row md:items-end md:justify-between">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-2xl font-bold leading-snug">Every sign heard.<br />Every word seen.</p>
          </div>
          <Link href="/setup" className="inline-flex h-14 items-center gap-2.5 self-start rounded-full bg-saffron px-8 text-lg font-bold text-navy md:self-auto">
            <Play className="size-5 fill-navy" /> Try the demo
          </Link>
        </div>
        <div className="mt-14 flex flex-col gap-2 border-t border-cream/10 pt-6 text-sm text-cream/60 sm:flex-row sm:justify-between">
          <span>Built for <strong className="text-cream">Design for Bharat 2026</strong> · Finals, Kolkata</span>
          <span>Team SignSetu · Sayan &amp; Ankit</span>
        </div>
      </div>
      <Tricolour />
    </footer>
  )
}
