/**
 * Utilidades de fechas para solicitudes de turno.
 * Las fechas viajan como "YYYY-MM-DD" y se interpretan en la zona horaria del negocio
 * (desplazamiento fijo configurado en `bookingRules.utcOffsetMinutes`), sin depender de
 * la zona del dispositivo de la clienta.
 */
import { bookingRules } from '../config/business'

export type BookingRules = Pick<
  typeof bookingRules,
  'openWeekdays' | 'slots' | 'minLeadHours' | 'maxAdvanceDays' | 'utcOffsetMinutes'
>

const MS_MIN = 60_000
const MS_HOUR = 3_600_000
const MS_DAY = 86_400_000

export const WEEKDAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
export const WEEKDAY_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
export const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

const pad = (n: number) => n.toString().padStart(2, '0')

export interface YMD {
  y: number
  m: number // 1-12
  d: number
}

export function toDateString({ y, m, d }: YMD): string {
  return `${y}-${pad(m)}-${pad(d)}`
}

/** Parseo estricto de "YYYY-MM-DD" (rechaza fechas inexistentes como 2026-02-31). */
export function parseDateString(value: string): YMD | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return null
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])]
  const probe = new Date(Date.UTC(y, m - 1, d))
  if (probe.getUTCFullYear() !== y || probe.getUTCMonth() !== m - 1 || probe.getUTCDate() !== d) return null
  return { y, m, d }
}

/** Fecha "de hoy" en la zona horaria del negocio. */
export function businessToday(now: Date, rules: BookingRules = bookingRules): YMD {
  const shifted = new Date(now.getTime() + rules.utcOffsetMinutes * MS_MIN)
  return { y: shifted.getUTCFullYear(), m: shifted.getUTCMonth() + 1, d: shifted.getUTCDate() }
}

export function addDays(value: string, days: number): string {
  const p = parseDateString(value)
  if (!p) return value
  const next = new Date(Date.UTC(p.y, p.m - 1, p.d) + days * MS_DAY)
  return toDateString({ y: next.getUTCFullYear(), m: next.getUTCMonth() + 1, d: next.getUTCDate() })
}

/** Día de la semana (0 = domingo). */
export function weekdayOf(value: string): number {
  const p = parseDateString(value)
  if (!p) return -1
  return new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()
}

/** Instante absoluto de un horario ("HH:MM") de una fecha en la zona del negocio. */
export function slotInstant(date: string, time: string, rules: BookingRules = bookingRules): Date | null {
  const p = parseDateString(date)
  const t = /^(\d{2}):(\d{2})$/.exec(time)
  if (!p || !t) return null
  const utc = Date.UTC(p.y, p.m - 1, p.d, Number(t[1]), Number(t[2])) - rules.utcOffsetMinutes * MS_MIN
  return new Date(utc)
}

/** Horarios habituales de una fecha (distintos de lunes a viernes y sábado). */
export function slotsFor(date: string, rules: BookingRules = bookingRules): string[] {
  if (!isOpenDay(date, rules)) return []
  return weekdayOf(date) === 6 ? rules.slots.saturday : rules.slots.weekdays
}

/** ["08:00","10:00"] → "8 · 10 hs". */
export function formatSlotList(slots: string[]): string {
  return `${slots.map((s) => String(Number(s.slice(0, 2)))).join(' · ')} hs`
}

/** Resumen legible de los horarios de atención. */
export function describeSchedule(rules: BookingRules = bookingRules): string {
  return `Lunes a viernes: ${formatSlotList(rules.slots.weekdays)}. Sábados: ${formatSlotList(rules.slots.saturday)}.`
}

export function isOpenDay(date: string, rules: BookingRules = bookingRules): boolean {
  return rules.openWeekdays.includes(weekdayOf(date))
}

/** Un horario es solicitable si es habitual, respeta anticipación mínima y máxima. */
export function isSlotAvailable(
  date: string,
  time: string,
  now: Date,
  rules: BookingRules = bookingRules,
): boolean {
  if (!slotsFor(date, rules).includes(time)) return false
  const instant = slotInstant(date, time, rules)
  if (!instant) return false
  const earliest = now.getTime() + rules.minLeadHours * MS_HOUR
  const latest = now.getTime() + rules.maxAdvanceDays * MS_DAY
  return instant.getTime() >= earliest && instant.getTime() <= latest
}

/** Una fecha es seleccionable si es día de atención y queda al menos un horario solicitable. */
export function isDateSelectable(date: string, now: Date, rules: BookingRules = bookingRules): boolean {
  if (!parseDateString(date)) return false
  return slotsFor(date, rules).some((time) => isSlotAvailable(date, time, now, rules))
}

/** Horarios solicitables de una fecha. */
export function getAvailableSlots(date: string, now: Date, rules: BookingRules = bookingRules): string[] {
  return slotsFor(date, rules).filter((time) => isSlotAvailable(date, time, now, rules))
}

/** Primer y último día (inclusive) dentro de la ventana de solicitud. */
export function getDateWindow(now: Date, rules: BookingRules = bookingRules): { min: string; max: string } {
  const today = toDateString(businessToday(now, rules))
  const lastInstant = new Date(now.getTime() + rules.maxAdvanceDays * MS_DAY)
  const max = toDateString(businessToday(lastInstant, rules))
  return { min: today, max }
}

/** Celdas del calendario de un mes (semana que empieza en lunes). `null` = relleno. */
export function getMonthCells(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month - 1, 1))
  const lead = (first.getUTCDay() + 6) % 7 // lunes = 0
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const cells: (string | null)[] = Array.from({ length: lead }, () => null)
  for (let d = 1; d <= days; d++) cells.push(toDateString({ y: year, m: month, d }))
  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

/** "2026-01-28" → "miércoles 28 de enero". */
export function formatDateLong(value: string): string {
  const p = parseDateString(value)
  if (!p) return value
  return `${WEEKDAY_NAMES[weekdayOf(value)]} ${p.d} de ${MONTH_NAMES[p.m - 1]}`
}

/** "2026-01-28" → "Miércoles 28 de enero" (primera letra en mayúscula). */
export function formatDateLongCap(value: string): string {
  const text = formatDateLong(value)
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** Valor especial de horario: la clienta propone otro horario a coordinar. */
export const OTHER_TIME = 'otro'

/** "14:00" → "14:00 hs". */
export function formatTime(time: string): string {
  return `${time} hs`
}

/** Texto de la preferencia de horario (habitual u "otro horario a coordinar"). */
export function formatTimePreference(time: string, otherTime = ''): string {
  if (time !== OTHER_TIME) return formatTime(time)
  const detail = otherTime.replace(/\s+/g, ' ').trim()
  return detail ? `Otro horario a coordinar: ${detail}` : 'Otro horario a coordinar'
}
