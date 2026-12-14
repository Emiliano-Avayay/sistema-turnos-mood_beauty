import { describe, expect, it } from 'vitest'
import {
  addDays,
  businessToday,
  formatDateLong,
  getAvailableSlots,
  getDateWindow,
  getMonthCells,
  isDateSelectable,
  isSlotAvailable,
  parseDateString,
  slotInstant,
  weekdayOf,
} from './dates'

// Lunes 26 de enero de 2026, 12:00 hs de Argentina (UTC-3)
const NOW = new Date('2026-01-26T12:00:00-03:00')

describe('fechas', () => {
  it('parsea estrictamente', () => {
    expect(parseDateString('2026-01-28')).toEqual({ y: 2026, m: 1, d: 28 })
    expect(parseDateString('2026-02-31')).toBeNull()
    expect(parseDateString('28/01/2026')).toBeNull()
  })

  it('calcula el día de la semana y formatea en español', () => {
    expect(weekdayOf('2026-01-28')).toBe(3)
    expect(formatDateLong('2026-01-28')).toBe('miércoles 28 de enero')
    expect(formatDateLong('2026-02-07')).toBe('sábado 7 de febrero')
  })

  it('"hoy" se calcula en la zona del negocio, no en UTC', () => {
    // 23:30 en Argentina del 26/01 ya es 27/01 en UTC
    const lateNight = new Date('2026-01-26T23:30:00-03:00')
    expect(businessToday(lateNight)).toEqual({ y: 2026, m: 1, d: 26 })
  })

  it('suma días entre meses', () => {
    expect(addDays('2026-01-30', 3)).toBe('2026-02-02')
  })

  it('construye el instante del horario con el desplazamiento del negocio', () => {
    expect(slotInstant('2026-01-28', '14:00')?.toISOString()).toBe('2026-01-28T17:00:00.000Z')
  })

  it('arma la grilla mensual empezando en lunes', () => {
    const cells = getMonthCells(2026, 1)
    expect(cells.length % 7).toBe(0)
    // 1 de enero de 2026 es jueves → 3 celdas vacías previas (lun, mar, mié)
    expect(cells.slice(0, 3)).toEqual([null, null, null])
    expect(cells[3]).toBe('2026-01-01')
  })
})

describe('disponibilidad de solicitud', () => {
  it('impide fechas pasadas', () => {
    expect(isDateSelectable('2026-01-25', NOW)).toBe(false)
    expect(isDateSelectable('2025-12-01', NOW)).toBe(false)
  })

  it('no permite domingos (atención de lunes a sábado)', () => {
    expect(isDateSelectable('2026-02-01', NOW)).toBe(false)
    expect(isDateSelectable('2026-02-02', NOW)).toBe(true)
    expect(isDateSelectable('2026-01-31', NOW)).toBe(true) // sábado
  })

  it('exige cinco horas de anticipación', () => {
    // ahora 12:00 → el primer horario solicitable de hoy es 18:00 (>= 17:00)
    expect(getAvailableSlots('2026-01-26', NOW)).toEqual(['18:00'])
    expect(isSlotAvailable('2026-01-26', '15:00', NOW)).toBe(false)
    // exactamente 5 horas de anticipación es válido
    const at13 = new Date('2026-01-26T13:00:00-03:00')
    expect(isSlotAvailable('2026-01-26', '18:00', at13)).toBe(true)
    const at1301 = new Date('2026-01-26T13:01:00-03:00')
    expect(isSlotAvailable('2026-01-26', '18:00', at1301)).toBe(false)
  })

  it('hoy no es seleccionable cuando ya no quedan horarios', () => {
    const evening = new Date('2026-01-26T15:00:00-03:00')
    expect(isDateSelectable('2026-01-26', evening)).toBe(false)
    expect(isDateSelectable('2026-01-27', evening)).toBe(true)
  })

  it('limita la anticipación máxima a unos 45 días', () => {
    // 45 días después: jueves 12 de marzo de 2026, 12:00
    expect(isSlotAvailable('2026-03-12', '10:00', NOW)).toBe(true)
    expect(isSlotAvailable('2026-03-12', '15:00', NOW)).toBe(false)
    expect(isDateSelectable('2026-03-13', NOW)).toBe(false)
  })

  it('solo permite los horarios habituales', () => {
    expect(isSlotAvailable('2026-01-28', '11:00', NOW)).toBe(false)
    for (const time of ['08:00', '10:00', '15:00', '18:00']) {
      expect(isSlotAvailable('2026-01-28', time, NOW)).toBe(true)
    }
  })

  it('los sábados no hay horario de las 18', () => {
    expect(getAvailableSlots('2026-01-31', NOW)).toEqual(['08:00', '10:00', '15:00'])
    expect(isSlotAvailable('2026-01-31', '18:00', NOW)).toBe(false)
  })

  it('devuelve la ventana de fechas', () => {
    expect(getDateWindow(NOW)).toEqual({ min: '2026-01-26', max: '2026-03-12' })
  })
})
