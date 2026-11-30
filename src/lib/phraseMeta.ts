import {
  Thermometer, Activity, Brain, Stethoscope, GlassWater, Pill, Orbit, HandHelping, CalendarCheck, Repeat,
  PenLine, HeartHandshake, CircleCheck, CircleX, MapPin, MessageSquare, type LucideIcon,
} from 'lucide-react'

// UI-only: icon per phrase id (ids come from Ankit's src/data/phrases.json).
// Unknown ids, if the dataset grows, fall back to a speech bubble.
const icons: Record<string, LucideIcon> = {
  fever: Thermometer, pain_here: Activity, headache: Brain, need_doctor: Stethoscope, need_water: GlassWater,
  need_medicine: Pill, feel_dizzy: Orbit, need_help: HandHelping, appointment: CalendarCheck,
  please_repeat: Repeat, write_it_down: PenLine, thank_you: HeartHandshake, yes: CircleCheck, no: CircleX,
  where_counter: MapPin,
}

// Who usually says it at the counter (for library filters). Anything not listed counts as "patient".
export type Who = 'patient' | 'staff' | 'both'
const staff: string[] = []
const both = ['yes', 'no', 'thank_you', 'please_repeat', 'write_it_down']
export const phraseWho = (id: string): Who => (staff.includes(id) ? 'staff' : both.includes(id) ? 'both' : 'patient')

export const phraseIcon = (id: string): LucideIcon => icons[id] ?? MessageSquare
export const urgent = (id: string) => id === 'need_help'
export const settingLabel = { opd: 'Hospital OPD', bank: 'Bank branch', govt: 'Govt office' } as const
