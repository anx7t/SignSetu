import {
  Hand, Stethoscope, Thermometer, Activity, Brain, Frown, Siren, Ticket, Clock, Pill, Toilet, PenLine,
  Armchair, IdCard, HeartHandshake, MessageSquare, type LucideIcon,
} from 'lucide-react'

// UI-only: icon per phrase id. Unknown ids (if the real engine adds more) fall back to a speech bubble.
const icons: Record<string, LucideIcon> = {
  hello: Hand, need_doctor: Stethoscope, fever: Thermometer, pain: Activity, headache: Brain, stomach: Frown,
  emergency: Siren, token: Ticket, wait_time: Clock, medicine: Pill, toilet: Toilet, write_down: PenLine,
  sit_wait: Armchair, show_id: IdCard, thank_you: HeartHandshake,
}

// Who usually says it at the counter (for library filters). Anything not listed counts as "both".
export type Who = 'patient' | 'staff' | 'both'
const staff = ['sit_wait', 'show_id']
const both = ['hello', 'thank_you', 'write_down']
export const phraseWho = (id: string): Who => (staff.includes(id) ? 'staff' : both.includes(id) ? 'both' : 'patient')

export const phraseIcon =(id: string): LucideIcon => icons[id] ?? MessageSquare
export const urgent = (id: string) => id === 'emergency'
export const settingLabel = { opd: 'Hospital OPD', bank: 'Bank branch', govt: 'Govt office' } as const
