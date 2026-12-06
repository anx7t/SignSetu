import Link from 'next/link'
import {
  Play, ArrowRight, ArrowUpRight, Smartphone, Hand, Mic, WifiOff, ShieldCheck, IndianRupee, ArrowLeftRight,
  Hospital, Landmark, Building2, Check, X, Rocket, Volume2,
} from 'lucide-react'
import { Logo, Tricolour } from '@/components/brand/Logo'
import { PhoneDemo } from './PhoneDemo'
import { Reveal, CountUp } from './Reveal'
import { LiveTry } from './LiveTry'

const wrap = 'mx-auto max-w-6xl px-5 sm:px-8'
const eyebrow = 'text-xs font-bold uppercase tracking-[0.16em]'
const h2 = 'mt-3 text-3xl font-extrabold leading-[1.1] tracking-[-0.025em] sm:text-4xl lg:text-[2.75rem]'

export function Nav() {
  return (
    <header className="sticky top-0 z-30 border-b border-navy/[0.06] bg-cream/80 backdrop-blur-md">
      <Tricolour />
      <nav className={`${wrap} flex h-16 items-center justify-between`}>
        <Link href="/" aria-label="SignSetu home"><Logo /></Link>
        <div className="hidden items-center gap-1 text-sm font-semibold text-muted md:flex">
          {[['#how', 'How it works'], ['#opd', 'At the OPD'], ['#try', 'Hear it'], ['#roadmap', 'Roadmap']].map(([href, label]) => (
            <a key={href} href={href} className="rounded-full px-4 py-2 transition hover:bg-navy/5 hover:text-navy">{label}</a>
          ))}
        </div>
        <Link href="/setup" className="inline-flex items-center gap-1.5 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold text-cream transition hover:bg-navy-deep">
          Open app <ArrowRight className="size-4" />
        </Link>
      </nav>
    </header>
  )
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="bg-dots absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_40%,black,transparent)]" />
      <div aria-hidden className="absolute -top-40 right-[-10%] -z-10 size-[560px] rounded-full bg-teal/10 blur-3xl" />
      <div aria-hidden className="absolute -left-40 top-60 -z-10 size-[420px] rounded-full bg-saffron/10 blur-3xl" />

      <div className={`${wrap} grid items-center gap-14 pb-16 pt-10 md:grid-cols-[1.15fr_1fr] md:pb-24 md:pt-20`}>
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-navy/10 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-navy shadow-soft">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-teal/60" />
              <span className="relative size-2 rounded-full bg-teal" />
            </span>
            Indian Sign Language ⇄ Voice, on one phone
          </span>
          <h1 className="mt-6 text-[2.6rem] font-extrabold leading-[1.04] tracking-[-0.035em] text-navy sm:text-6xl md:text-5xl lg:text-[4.1rem]">
            Every sign heard.
            <br />
            Every word <span className="relative whitespace-nowrap text-gradient">seen.<Underline /></span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
            SignSetu turns any phone on a hospital, bank or government counter into a live two-way interpreter
            for deaf citizens. No interpreter to book, no waiting, and signs are read even without internet.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href="/setup" className="group inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-saffron px-8 text-lg font-bold text-navy shadow-[0_10px_30px_-10px_rgb(242_140_40/0.8)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_-10px_rgb(242_140_40/0.9)]">
              <Play className="size-5 fill-navy" /> Try the demo
            </Link>
            <a href="#how" className="group inline-flex h-14 items-center justify-center gap-2 rounded-full border border-navy/15 bg-white/60 px-6 text-base font-semibold text-navy transition hover:border-navy/30 hover:bg-white">
              How it works <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </a>
          </div>
          <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-muted">
            {['Signs read offline', 'Runs on low-cost phones', 'English · हिन्दी · বাংলা'].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5"><Check className="size-4 text-leaf" />{t}</li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <PhoneDemo />
          <div aria-hidden className="glass animate-float absolute -left-6 top-16 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-navy shadow-soft lg:flex">
            <span className="grid size-7 place-items-center rounded-lg bg-leaf/10"><WifiOff className="size-4 text-leaf" /></span> Signs read offline
          </div>
          <div aria-hidden style={{ animationDelay: '-3s' }} className="glass animate-float absolute -right-10 -bottom-3 hidden items-center gap-2 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-navy shadow-soft lg:flex">
            <span className="grid size-7 place-items-center rounded-lg bg-saffron/20"><Volume2 className="size-4 text-[#B8600F]" /></span> Natural Indian voice
          </div>
        </div>
      </div>
      <Stats />
    </section>
  )
}

const Underline = () => (
  <svg viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full sm:-bottom-2 sm:h-3" aria-hidden>
    <path d="M3 9C50 3 150 2 197 7" fill="none" stroke="#F28C28" strokeWidth="5" strokeLinecap="round" />
  </svg>
)

const stats = [
  { value: '50 lakh+', label: 'Indians with a hearing disability', note: 'Census 2011' },
  { value: '20', label: 'OPD sentences in the first pilot', note: '15 patient · 5 staff' },
  { value: '3', label: 'Staff languages', note: 'English · हिन्दी · বাংলা' },
  { value: '0', label: 'Video frames uploaded', note: 'Signs read on the phone' },
]

export function Stats() {
  return (
    <section aria-label="SignSetu at a glance" className={`${wrap} pb-20`}>
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[1.75rem] border border-navy/[0.08] bg-navy/[0.08] shadow-soft lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white p-5 sm:p-7">
            <dt className="sr-only">{s.label}</dt>
            <dd className="text-3xl font-extrabold tracking-[-0.03em] text-navy sm:text-4xl"><CountUp value={s.value} /></dd>
            <dd className="mt-2 text-sm font-semibold leading-snug text-ink sm:text-base">{s.label}</dd>
            <dd className="mt-1 text-sm text-muted">{s.note}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const steps = [
  { Icon: Smartphone, title: 'Place a phone on the counter', body: 'Any Android phone, propped up facing the citizen. Pick the setting and language once.' },
  { Icon: Hand, title: 'The citizen signs', body: 'SignSetu reads the ISL sign and shows it in large text, then speaks it aloud for the staff.' },
  { Icon: Mic, title: 'The staff simply talks', body: 'Their words appear on screen with the matching sign clip, so the reply is seen, not guessed.' },
]

function SectionHead({ id, kicker, kickerClass = 'text-teal', title, sub, light = false }: {
  id?: string; kicker: string; kickerClass?: string; title: string; sub?: string; light?: boolean
}) {
  return (
    <div className="max-w-2xl">
      <p className={`${eyebrow} ${kickerClass}`}>{kicker}</p>
      <h2 id={id} className={`${h2} ${light ? 'text-cream' : 'text-navy'}`}>{title}</h2>
      {sub && <p className={`mt-5 text-lg leading-relaxed ${light ? 'text-cream/70' : 'text-muted'}`}>{sub}</p>}
    </div>
  )
}

export function Steps() {
  return (
    <section id="how" aria-labelledby="how-title" className="scroll-mt-20 border-y border-navy/[0.06] bg-white py-20 sm:py-28">
      <div className={wrap}>
        <Reveal><SectionHead id="how-title" kicker="How it works" title="One phone. Both directions. Three steps."
          sub="No app store, no special hardware, no training. Open the link, set it up once, and the counter is ready." /></Reveal>
        <ol className="relative mt-14 grid gap-5 md:grid-cols-3">
          <span aria-hidden className="absolute left-[16%] right-[16%] top-[3.25rem] hidden border-t-2 border-dashed border-navy/10 md:block" />
          {steps.map(({ Icon, title, body }, i) => (
            <li key={title} className="relative"><Reveal delay={i * 120} className="h-full"><div className="h-full rounded-[1.75rem] border border-navy/[0.08] bg-cream/60 p-7 transition hover:-translate-y-1 hover:bg-white hover:shadow-soft">
              <div className="flex items-center justify-between">
                <span className="grid size-14 place-items-center rounded-2xl bg-navy text-cream shadow-soft"><Icon className="size-7" /></span>
                <span className="font-mono text-sm font-bold text-navy/30">0{i + 1}</span>
              </div>
              <h3 className="mt-6 text-xl font-bold text-navy">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{body}</p>
            </div></Reveal></li>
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
          <SectionHead kicker="First pilot · Hospital OPD" kickerClass="text-[#B8600F]" title="The registration counter, without the guesswork." />
          <p className="mt-5 text-lg leading-relaxed text-muted">
            More than 50 lakh Indians live with a hearing disability (Census 2011), yet almost no OPD counter has an ISL interpreter.
            Symptoms get lost in gestures and scribbled notes.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            SignSetu starts with the 20 sentences that matter most at registration: <strong className="text-navy">15 patient signs and 5 staff replies</strong>.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-navy/[0.08] bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">Today</p>
              {['Pen and paper', 'A relative must come along', 'Symptoms misunderstood'].map((t) => (
                <p key={t} className="mt-3 flex items-start gap-2.5 text-[15px] text-ink">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#C2410C]/10"><X className="size-3 text-[#C2410C]" strokeWidth={3} /></span>{t}
                </p>
              ))}
            </div>
            <div className="rounded-2xl bg-navy p-5 text-cream shadow-lift">
              <p className="text-xs font-bold uppercase tracking-wider text-cream/60">With SignSetu</p>
              {['Signs become speech', 'Speech becomes signs', 'Patient comes alone, with dignity'].map((t) => (
                <p key={t} className="mt-3 flex items-start gap-2.5 text-[15px]">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-teal/25"><Check className="size-3 text-teal" strokeWidth={3} /></span>{t}
                </p>
              ))}
            </div>
          </div>
        </div>

        <div className="relative">
          <div aria-hidden className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-dots" />
          <div className="rounded-[2rem] border border-navy/[0.06] bg-white p-5 shadow-lift sm:p-7">
            <div className="mb-5 flex items-center justify-between border-b border-navy/[0.06] pb-4">
              <span className="inline-flex items-center gap-2 text-sm font-bold text-navy"><Hospital className="size-5 text-teal" /> OPD registration · 9:42 am</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-leaf/10 px-2.5 py-1 text-xs font-bold text-leaf">
                <span className="size-1.5 rounded-full bg-leaf" /> On-device
              </span>
            </div>
            <ul className="space-y-3">
              {convo.map((c, i) => {
                const p = c.who === 'Patient'
                return (
                  <li key={i} className={`flex ${p ? '' : 'justify-end'}`}>
                    <Reveal delay={i * 220} className="max-w-[82%]"><div className={`rounded-3xl px-5 py-3.5 ${p ? 'rounded-bl-md bg-teal/10' : 'rounded-br-md bg-saffron/15'}`}>
                      <p className={`text-[11px] font-bold uppercase tracking-wider ${p ? 'text-teal' : 'text-[#B8600F]'}`}>
                        {c.who} {c.via} {p ? '→ voice' : '→ sign'}
                      </p>
                      <p className="mt-1 text-lg font-semibold text-navy">{c.text}</p>
                    </div></Reveal>
                  </li>
                )
              })}
            </ul>
          </div>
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
    <section className="relative overflow-hidden bg-navy py-20 text-cream sm:py-28">
      <div aria-hidden className="absolute -right-32 -top-32 size-[480px] rounded-full bg-teal/15 blur-3xl" />
      <div className={`${wrap} relative`}>
        <SectionHead kicker="Why it works on the ground" kickerClass="text-saffron" title="Made for real Indian counters." light />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 100}><div className="h-full rounded-[1.5rem] border border-cream/10 bg-cream/[0.04] p-7 transition hover:border-cream/20 hover:bg-cream/[0.07]">
              <span className="grid size-12 place-items-center rounded-xl bg-teal/15"><Icon className="size-6 text-teal" strokeWidth={2} /></span>
              <h3 className="mt-5 text-lg font-bold">{title}</h3>
              <p className="mt-2 leading-relaxed text-cream/70">{body}</p>
            </div></Reveal>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <span className="mr-1 text-sm font-semibold text-cream/60">Built for</span>
          {[[Hospital, 'Hospital OPD', 'Pilot'], [Landmark, 'Bank branch', 'Next'], [Building2, 'Government office', 'Next']].map(([Icon, label, tag]) => {
            const I = Icon as typeof Hospital
            return (
              <span key={label as string} className="inline-flex items-center gap-2 rounded-full border border-cream/15 py-2 pl-4 pr-2 text-sm font-semibold">
                <I className="size-4 text-saffron" /> {label as string}
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${tag === 'Pilot' ? 'bg-saffron text-navy' : 'bg-cream/10 text-cream/70'}`}>{tag as string}</span>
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
        <SectionHead kicker="Languages" title="One sign language. The staff's own language."
          sub="Citizens sign in ISL. Staff hear and speak in English, Hindi or Bengali." />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {langs.map((l, i) => (
            <Reveal key={l.code} delay={i * 120}><div className="flex h-full flex-col rounded-[1.75rem] border border-navy/[0.06] bg-white p-7 shadow-soft transition hover:-translate-y-1 hover:shadow-lift">
              <div className="flex items-center justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-navy text-base font-bold text-cream">{l.code}</span>
                <span className="text-sm font-semibold text-muted">{l.name}</span>
              </div>
              <p className="mt-7 text-xs font-bold uppercase tracking-wider text-teal">Patient signs, staff hears</p>
              <p className="mt-1 text-[1.65rem] font-bold leading-tight text-navy">{l.hello}</p>
              <div className="mt-6 border-t border-navy/[0.06] pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#B8600F]">Staff says, patient sees</p>
                <p className="mt-1 text-lg text-ink">{l.line}</p>
              </div>
            </div></Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TryIt() {
  return (
    <section id="try" className="scroll-mt-20 border-y border-navy/[0.06] bg-white py-20 sm:py-28">
      <div className={wrap}>
        <Reveal>
          <SectionHead kicker="Hear it yourself" title="Tap a sign. Hear what the counter hears."
            sub="This is the same voice the staff hear when a citizen signs. Switch language to hear it in Hindi or Bengali." />
        </Reveal>
        <Reveal delay={120} className="mt-12"><LiveTry /></Reveal>
      </div>
    </section>
  )
}

const roadmap = [
  { Icon: Hospital, tag: 'Now', title: 'Hospital OPD pilot', body: '20 sentences for registration: 15 patient signs and 5 staff replies in 3 languages.', on: true },
  { Icon: Landmark, tag: 'Next', title: 'Bank branches', body: 'Account opening, cash deposit and KYC phrases for the counter.', on: false },
  { Icon: Building2, tag: 'Next', title: 'Government offices', body: 'Forms, tokens and certificates at the service window.', on: false },
  { Icon: Rocket, tag: 'Later', title: 'Open phrase packs', body: 'Deaf community and NGOs add new signs, so coverage grows beyond the first 20.', on: false },
]

export function Roadmap() {
  return (
    <section id="roadmap" className="scroll-mt-20 py-20 sm:py-28">
      <div className={wrap}>
        <Reveal><SectionHead kicker="Roadmap" title="Starts at the OPD. Built to spread." sub="One counter at a time, with each setting adding its own phrase pack." /></Reveal>
        <ol className="relative mt-14 grid gap-5 md:grid-cols-4">
          <span aria-hidden className="absolute left-[12%] right-[12%] top-7 hidden border-t-2 border-dashed border-navy/15 md:block" />
          {roadmap.map(({ Icon, tag, title, body, on }, i) => (
            <li key={title} className="relative"><Reveal delay={i * 110} className="h-full">
              <div className="relative h-full">
                <span className={`relative z-10 grid size-14 place-items-center rounded-2xl shadow-soft ${on ? 'bg-saffron text-navy' : 'bg-white text-navy ring-1 ring-navy/10'}`}><Icon className="size-6" /></span>
                <span className={`mt-5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${on ? 'bg-saffron/20 text-[#B8600F]' : 'bg-navy/[0.06] text-muted'}`}>{tag}</span>
                <h3 className="mt-2 text-lg font-bold text-navy">{title}</h3>
                <p className="mt-1.5 leading-relaxed text-muted">{body}</p>
              </div>
            </Reveal></li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Cta() {
  return (
    <section className={`${wrap} pb-20 sm:pb-28`}>
      <div className="relative overflow-hidden rounded-[2rem] bg-saffron px-7 py-12 sm:px-12 sm:py-14">
        <div aria-hidden className="absolute -right-20 -top-20 size-72 rounded-full bg-white/20 blur-2xl" />
        <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.025em] text-navy sm:text-4xl">See it work in under a minute.</h2>
            <p className="mt-3 text-lg text-navy/80">Open SignSetu on any phone with a camera. No install, no account.</p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-3">
              <Link href="/setup" className="inline-flex h-14 whitespace-nowrap items-center justify-center gap-2.5 rounded-full bg-navy px-8 text-lg font-bold text-cream transition hover:bg-navy-deep">
                <Play className="size-5 fill-cream" /> Try the demo
              </Link>
              <Link href="/demo" className="inline-flex h-14 whitespace-nowrap items-center justify-center gap-2 rounded-full border-2 border-navy/20 px-6 font-bold text-navy transition hover:border-navy/40">
                No camera? Watch it
              </Link>
            </div>
            <figure className="flex flex-col items-center gap-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/qr.svg" alt="QR code linking to signsetu-hazel.vercel.app" width={136} height={136} className="size-[136px] rounded-2xl bg-white p-1.5 shadow-lg" />
              <figcaption className="text-xs font-bold uppercase tracking-[0.12em] text-navy/80">Scan to open</figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>
  )
}

const footerLinks = [
  { head: 'Product', links: [['/setup', 'Open the app'], ['/demo', 'Watch the demo'], ['/phrases', 'Phrase list']] },
  { head: 'Learn', links: [['#how', 'How it works'], ['#opd', 'At the OPD'], ['#languages', 'Languages']] },
]

export function Footer() {
  return (
    <footer className="bg-navy-deep text-cream">
      <div className={`${wrap} py-16`}>
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <Logo light />
            <p className="mt-5 max-w-sm text-2xl font-bold leading-snug">Every sign heard.<br />Every word seen.</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">A two-way Indian Sign Language interpreter for public service counters.</p>
          </div>
          {footerLinks.map((col) => (
            <div key={col.head}>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-cream/50">{col.head}</p>
              <ul className="mt-4 space-y-3">
                {col.links.map(([href, label]) => (
                  <li key={href}>
                    {href.startsWith('#')
                      ? <a href={href} className="text-cream/80 transition hover:text-cream">{label}</a>
                      : <Link href={href} className="group inline-flex items-center gap-1 text-cream/80 transition hover:text-cream">{label}<ArrowUpRight className="size-3.5 opacity-0 transition group-hover:opacity-100" /></Link>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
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
