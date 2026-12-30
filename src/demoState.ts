import { providers, sampleAppointments, catalogProviders } from './providers'
import { calendar, manualKey, TIME_SLOTS } from './schedule'

export type Language = 'es' | 'en'
export type Appointment = {
  id: string; mechanicId: string; customerName?: string; mine?: boolean;
  vehicle: string; serviceId: string; price: number; dateId: string; timeSlot: string;
  status: string; notes: string; notesEs?: string;
}
export type DemoMessage = { mechanicId: string; channel: string; message: string; time: string }
export type DemoCatalogs = Record<string, [number, number]>
export type DemoState = {
  version: 1; lang: Language; darkMode: boolean; appointments: Appointment[];
  manual: Record<string, boolean>; pauses: Record<string, string | null>;
  favorites: string[]; inbox: DemoMessage[]; catalogs: DemoCatalogs;
}
export const STORAGE_KEY = 'pitlinks.demo.v1'
const isDate = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)
const statuses = new Set(['pending','confirmed','on_the_way','in_service','completed','declined'])
function validAppointment(a: unknown, directory): a is Appointment {
  if (!isObject(a)) return false
  const provider = directory.find(p => p.id === a.mechanicId)
  return !!provider && typeof a.id === 'string' && typeof a.vehicle === 'string' &&
    typeof a.notes === 'string' && typeof a.status === 'string' && statuses.has(a.status) &&
    isDate(a.dateId) && typeof a.timeSlot === 'string' && TIME_SLOTS.includes(a.timeSlot) &&
    provider.servicesMenu.some(s => s.id === a.serviceId && s.price === a.price) &&
    (a.mine === true || typeof a.customerName === 'string')
}
export function seedDemo(today: string): DemoState {
  const tomorrow = calendar(today, 'en')[1].id
  return {
    version: 1, lang: 'es', darkMode: false, appointments: sampleAppointments(today),
    manual: Object.fromEntries([
      ['m1','11:00 AM'], ['m2','09:30 AM'], ['m3','08:00 AM'],
      ['m4','08:00 AM'], ['m4','09:30 AM'], ['m5','09:30 AM'], ['m5','11:00 AM'],
    ].map(([id,slot]) => [manualKey(id,tomorrow,slot),true])),
    pauses: Object.fromEntries(providers.map(m => [m.id,m.id === 'm5' ? today : null])),
    favorites: [], inbox: [], catalogs: {},
  }
}
export function loadDemo(today: string): DemoState {
  const seed = seedDemo(today)
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
    if (!isObject(raw) || raw.version !== 1) return seed
    // Retain only valid ZIP/reference pairs; catalog IDs and prices can be
    // reconstructed deterministically without persisting fictional profiles.
    const catalogs: DemoCatalogs = isObject(raw.catalogs) ? Object.fromEntries(
      Object.entries(raw.catalogs).filter(([key, point]) =>
        /^\d{5}$/.test(key) && Array.isArray(point) && point.length === 2 &&
        point.every(Number.isFinite) && Math.abs(point[0]) <= 85 && Math.abs(point[1]) <= 180
      )
    ) as DemoCatalogs : {}
    const directory = [...providers, ...catalogProviders(catalogs)]
    const ids = new Set(directory.map(p => p.id))
    const appointments = Array.isArray(raw.appointments) && raw.appointments.every(a => validAppointment(a, directory))
      ? raw.appointments : seed.appointments
    const manual = isObject(raw.manual) ? Object.fromEntries(Object.entries(raw.manual).filter(([k,v]) => {
      const [id, date, slot] = k.split('_')
      return ids.has(id) && isDate(date) && TIME_SLOTS.includes(slot) && typeof v === 'boolean'
    })) as Record<string,boolean> : seed.manual
    const pauses = isObject(raw.pauses) ? Object.fromEntries(Object.entries(raw.pauses).filter(([k,v]) =>
      ids.has(k) && (v === null || isDate(v)))) as Record<string,string|null> : seed.pauses
    const inbox = Array.isArray(raw.inbox) ? raw.inbox.filter((m): m is DemoMessage =>
      isObject(m) && typeof m.mechanicId === 'string' && ids.has(m.mechanicId) &&
      ['call','message','whatsapp'].includes(String(m.channel)) && typeof m.message === 'string' && typeof m.time === 'string') : []
    return {
      version: 1, lang: raw.lang === 'en' ? 'en' : 'es', darkMode: raw.darkMode === true,
      appointments, manual, pauses, inbox, catalogs,
      favorites: Array.isArray(raw.favorites) ? [...new Set(raw.favorites.filter((id): id is string => typeof id === 'string' && ids.has(id)))] : [],
    }
  } catch { return seed }
}
export function saveDemo(state: DemoState): boolean {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); return true }
  catch { return false }
}
