import {
  Thermometer, Activity, Brain, Stethoscope, GlassWater, Pill, Orbit, HandHelping, CalendarCheck, Repeat,
  PenLine, HeartHandshake, CircleCheck, CircleX, MapPin, MessageSquare, Armchair, IdCard, Signpost,
  CalendarClock, ClipboardList, type LucideIcon,
} from 'lucide-react'

// UI-only: icon per phrase id (ids come from Ankit's src/data/phrases.json).
// Unknown ids, if the dataset grows, fall back to a speech bubble.
const icons: Record<string, LucideIcon> = {
  fever: Thermometer, pain_here: Activity, headache: Brain, need_doctor: Stethoscope, need_water: GlassWater,
  need_medicine: Pill, feel_dizzy: Orbit, need_help: HandHelping, appointment: CalendarCheck,
  please_repeat: Repeat, write_it_down: PenLine, thank_you: HeartHandshake, yes: CircleCheck, no: CircleX,
  where_counter: MapPin, staff_sit_wait: Armchair, staff_show_id: IdCard, staff_go_counter: Signpost,
  staff_come_tomorrow: CalendarClock, staff_take_form: ClipboardList,
}

export const phraseIcon = (id: string): LucideIcon => icons[id] ?? MessageSquare
export const urgent = (id: string) =>
  ['need_help', 'need_doctor', 'pain_here'].includes(id)
export const settingLabel = { opd: 'Hospital OPD', bank: 'Bank branch', govt: 'Govt office' } as const
