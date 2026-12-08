import { describe, expect, it } from 'vitest'
import { calculatePrice } from '../lib/pricing'
import { validateServices } from '../lib/validation'
import { bookingReducer, initialBookingState, type BookingAction, type BookingState } from './state'

const run = (actions: BookingAction[], from: BookingState = initialBookingState) =>
  actions.reduce(bookingReducer, from)

const NOW = new Date('2026-01-26T12:00:00-03:00')

describe('bookingReducer', () => {
  it('uñas: elegir servicio y adicional', () => {
    const s = run([
      { type: 'selectCategory', category: 'nails' },
      { type: 'selectNail', id: 'soft' },
      { type: 'toggleCharms' },
    ])
    expect(calculatePrice(s.selection).total).toBe(18000)
  })

  it('el adicional se descarta si se cambia a "retirado"', () => {
    const s = run([
      { type: 'selectCategory', category: 'nails' },
      { type: 'selectNail', id: 'semi' },
      { type: 'toggleCharms' },
      { type: 'selectNail', id: 'removal' },
    ])
    expect(s.selection.charms).toBe(false)
    expect(calculatePrice(s.selection).total).toBe(5000)
  })

  it('trenzas: "dos trenzas" fija la cantidad en 2 y "bucles" borra el tipo', () => {
    const pair = run([
      { type: 'selectCategory', category: 'braids' },
      { type: 'selectBraidMode', mode: 'pair' },
    ])
    expect(pair.selection.braidQuantity).toBe(2)
    const loops = run(
      [
        { type: 'setBraidStyle', id: 'cocidas' },
        { type: 'selectBraidMode', mode: 'loops' },
      ],
      pair,
    )
    expect(loops.selection.braidStyleId).toBeNull()
  })

  it('limita la cantidad de trenzas individuales', () => {
    const s = run([
      { type: 'selectCategory', category: 'braids' },
      { type: 'selectBraidMode', mode: 'individual' },
      { type: 'setBraidQuantity', quantity: 99 },
    ])
    expect(s.selection.braidQuantity).toBe(30)
    expect(run([{ type: 'setBraidQuantity', quantity: 0 }], s).selection.braidQuantity).toBe(1)
  })

  it('promo: se aplica a precio cerrado y limita a 4 trenzas', () => {
    const s = run([{ type: 'preset', preset: { kind: 'promo', id: 'braids-kapping' } }])
    expect(s.category).toBe('promo')
    expect(validateServices(s)).toBeNull()
    expect(calculatePrice(s.selection).total).toBe(17000)
    const more = run([{ type: 'setBraidQuantity', quantity: 10 }], s)
    expect(more.selection.braidQuantity).toBe(4)
    expect(calculatePrice(more.selection).total).toBe(17000)
  })

  it('en uñas + trenzas la promo no se aplica sola y puede aceptarse después', () => {
    const s = run([
      { type: 'selectCategory', category: 'nails' },
      { type: 'selectNail', id: 'semi' },
      { type: 'setExtraOpen', open: true },
      { type: 'selectBraidMode', mode: 'individual' },
      { type: 'setBraidQuantity', quantity: 4 },
    ])
    expect(calculatePrice(s.selection).total).toBe(20000)
    const promo = run([{ type: 'setUsePromo', value: true }], s)
    expect(calculatePrice(promo.selection).total).toBe(15000)
    // al superar las 4 trenzas la promo deja de estar activa
    const over = run([{ type: 'setBraidQuantity', quantity: 6 }], promo)
    expect(over.selection.usePromo).toBe(false)
    expect(calculatePrice(over.selection).total).toBe(12000 + 6 * 2000)
  })

  it('no permite activar una promo que no aplica', () => {
    const s = run([
      { type: 'selectCategory', category: 'nails' },
      { type: 'selectNail', id: 'removal' },
      { type: 'setExtraOpen', open: true },
      { type: 'selectBraidMode', mode: 'individual' },
      { type: 'setUsePromo', value: true },
    ])
    expect(s.selection.usePromo).toBe(false)
  })

  it('quitar la categoría extra limpia sus campos', () => {
    const s = run([
      { type: 'selectCategory', category: 'nails' },
      { type: 'selectNail', id: 'semi' },
      { type: 'setExtraOpen', open: true },
      { type: 'selectBraidMode', mode: 'loops' },
      { type: 'setExtraOpen', open: false },
    ])
    expect(s.selection.braidMode).toBeNull()
    expect(calculatePrice(s.selection).total).toBe(12000)
  })

  it('cambiar de categoría reinicia la selección pero conserva los datos personales', () => {
    const s = run([
      { type: 'setName', value: 'Camila Pérez' },
      { type: 'selectCategory', category: 'nails' },
      { type: 'selectNail', id: 'semi' },
      { type: 'selectCategory', category: 'braids' },
    ])
    expect(s.selection.nailServiceId).toBeNull()
    expect(s.name).toBe('Camila Pérez')
  })

  it('al cambiar de fecha se limpia un horario que ya no es solicitable', () => {
    const s = run([
      { type: 'setDate', date: '2026-01-28', now: NOW },
      { type: 'setTime', time: '09:00' },
      { type: 'setDate', date: '2026-01-26', now: NOW },
    ])
    expect(s.time).toBe('')
    const kept = run([
      { type: 'setDate', date: '2026-01-28', now: NOW },
      { type: 'setTime', time: '14:00' },
      { type: 'setDate', date: '2026-01-29', now: NOW },
    ])
    expect(kept.time).toBe('14:00')
  })
})
