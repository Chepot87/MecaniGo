// All appointments are single-provider intervals in Winter Haven local time.
const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hourCycle: 'h23',
  hour: '2-digit',
  minute: '2-digit',
})

export function localClock(instant = new Date()) {
  const fields = Object.fromEntries(formatter.formatToParts(instant).map((p) => [p.type, p.value]))
  const { year, month, day, hour, minute } = fields
  return { today: [year, month, day].join('-'), minute: Number(hour) * 60 + Number(minute) }
}

export function calendar(today, lang) {
  const format = (opts) =>
    new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { timeZone: 'UTC', ...opts })
  const dow = format({ weekday: 'short' })
  const sub = format({ month: 'short', day: 'numeric' })
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.parse(today + 'T12:00:00Z') + index * 86400000)
    const label = index === 0 ? (lang === 'es' ? 'Hoy' : 'Today') : dow.format(date).replace('.', '')
    return {
      id: date.toISOString().slice(0, 10),
      label: label[0].toUpperCase() + label.slice(1),
      sub: sub.format(date),
    }
  })
}

export const TIME_SLOTS = ['08:00 AM', '09:30 AM', '11:00 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM']
const durations = {
  brakes: 120,
  diagnostics: 60,
  battery: 30,
  tires: 60,
  oil: 45,
  ac: 120,
  engine: 180,
  electrical: 120,
}
export function duration(m, service) {
  return (durations[service] ?? 60) + (m.mode === 'mobile' ? 30 : 0)
}
const minutes = (slot) => 480 + 90 * TIME_SLOTS.indexOf(slot)
const overlaps = (start, end, otherStart, otherEnd) => start < otherEnd && otherStart < end
export const manualKey = (id, date, slot) => [id, date, slot].join('_')

// Derive occupancy from the requests. A declined job never leaves an orphaned block.
export function occupied(m, date, start, end, { appointments, manual }) {
  for (const a of appointments) {
    if (a.mechanicId !== m.id || a.dateId !== date || a.status === 'declined') continue
    const from = minutes(a.timeSlot)
    if (overlaps(start, end, from, from + duration(m, a.serviceId))) return 'booked'
  }
  return TIME_SLOTS.some(
    (slot) => manual[manualKey(m.id, date, slot)] && overlaps(start, end, minutes(slot), minutes(slot) + 90),
  )
    ? 'manual'
    : null
}

export function slotState(m, date, slot, service, state) {
  const { today, minute } = state.clock
  if (!TIME_SLOTS.includes(slot) || date < today) return 'past'
  const start = minutes(slot)
  const end = start + duration(m, service)
  const conflict = occupied(m, date, start, end, state)
  if (conflict) return conflict
  if (m.pauseDate === date) return 'paused'
  if (date === today && start <= minute) return 'past'
  if (end > 19 * 60) return 'tooLate'
  return null
}

export function canContact(m, service, state) {
  const { today, minute } = state.clock
  const end = minute + duration(m, service)
  if (m.pauseDate === today || (!m.onCall && (minute < 480 || end > 19 * 60))) return false
  if (
    state.appointments.some(
      (a) => a.mechanicId === m.id && a.dateId === today && ['on_the_way', 'in_service'].includes(a.status),
    )
  )
    return false
  return !occupied(m, today, minute, end, state)
}

export function managerState(m, date, slot, state) {
  const start = minutes(slot)
  return occupied(m, date, start, start + 90, state)
}

export function availability(m, service, days, state) {
  const first = days
    .map((day) => ({
      ...day,
      slots: TIME_SLOTS.filter((slot) => !slotState(m, day.id, slot, service, state)),
    }))
    .find((day) => day.slots.length)
  return {
    first,
    today: first?.id === state.clock.today,
    now: canContact(m, service, state),
  }
}
