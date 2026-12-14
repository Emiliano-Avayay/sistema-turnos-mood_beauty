import { describe, expect, it } from 'vitest'
import {
  calculatePrice,
  emptySelection,
  getApplicablePromo,
  getBraidCount,
  getPromoSuggestion,
  needsReferencePhoto,
  type OrderSelection,
} from './pricing'

const sel = (patch: Partial<OrderSelection>): OrderSelection => ({ ...emptySelection, ...patch })

describe('calculatePrice — uñas', () => {
  it('suma cada servicio de uñas con su precio de lista', () => {
    expect(calculatePrice(sel({ nailServiceId: 'semi' })).total).toBe(12000)
    expect(calculatePrice(sel({ nailServiceId: 'kapping' })).total).toBe(14000)
    expect(calculatePrice(sel({ nailServiceId: 'soft' })).total).toBe(16000)
    expect(calculatePrice(sel({ nailServiceId: 'removal' })).total).toBe(5000)
    expect(calculatePrice(sel({ nailServiceId: 'service' })).total).toBe(12000)
  })

  it('los servicios de uñas no son estimados', () => {
    expect(calculatePrice(sel({ nailServiceId: 'semi' })).estimated).toBe(false)
  })

  it('suma $1.000 por el adicional de dijes/perlas/strass', () => {
    const price = calculatePrice(sel({ nailServiceId: 'semi', charms: true }))
    expect(price.total).toBe(13000)
    expect(price.lines.map((l) => l.id)).toEqual(['nail', 'charms'])
  })

  it('ignora el adicional si el servicio no lo admite (retirado) o no hay servicio', () => {
    expect(calculatePrice(sel({ nailServiceId: 'removal', charms: true })).total).toBe(5000)
    expect(calculatePrice(sel({ charms: true })).total).toBe(0)
  })

  it('una selección vacía no tiene servicios ni total', () => {
    const price = calculatePrice(emptySelection)
    expect(price.hasServices).toBe(false)
    expect(price.total).toBe(0)
    expect(price.lines).toEqual([])
  })
})

describe('calculatePrice — trenzas', () => {
  it('trenzas individuales: desde $2.000 por unidad y precio estimado', () => {
    const price = calculatePrice(sel({ braidMode: 'individual', braidQuantity: 3 }))
    expect(price.total).toBe(6000)
    expect(price.estimated).toBe(true)
    expect(price.lines[0].label).toBe('Trenzas individuales × 3')
  })

  it('dos trenzas en toda la cabeza: $3.000 cada una (cantidad fija 2)', () => {
    const price = calculatePrice(sel({ braidMode: 'pair', braidQuantity: 9 }))
    expect(price.total).toBe(6000)
    expect(getBraidCount(sel({ braidMode: 'pair', braidQuantity: 9 }))).toBe(2)
    expect(price.estimated).toBe(true)
  })

  it('trenzas con bucles: $8.000 en total, sin multiplicar por cantidad', () => {
    expect(calculatePrice(sel({ braidMode: 'loops', braidQuantity: 5 })).total).toBe(8000)
  })

  it('incluye el tipo de trenza en el detalle', () => {
    const price = calculatePrice(sel({ braidMode: 'individual', braidQuantity: 2, braidStyleId: 'cocidas' }))
    expect(price.lines[0].detail).toContain('Cocidas')
  })

  it('una cantidad inválida no genera línea de trenzas', () => {
    expect(calculatePrice(sel({ braidMode: 'individual', braidQuantity: 0 })).hasServices).toBe(false)
    expect(calculatePrice(sel({ braidMode: 'individual', braidQuantity: 31 })).hasServices).toBe(false)
    expect(calculatePrice(sel({ braidMode: 'individual', braidQuantity: 1.5 })).hasServices).toBe(false)
  })

  it('uñas + trenzas sin promo suman los precios individuales', () => {
    const price = calculatePrice(sel({ nailServiceId: 'soft', braidMode: 'individual', braidQuantity: 4 }))
    expect(price.total).toBe(16000 + 8000)
    expect(price.estimated).toBe(true)
  })
})

describe('promociones', () => {
  const promoSel = (nail: OrderSelection['nailServiceId'], qty: number, extra: Partial<OrderSelection> = {}) =>
    sel({ nailServiceId: nail, braidMode: 'individual', braidQuantity: qty, usePromo: true, ...extra })

  it('trenzas + semipermanente = $15.000', () => {
    expect(calculatePrice(promoSel('semi', 4)).total).toBe(15000)
  })
  it('trenzas + kapping = $17.000', () => {
    expect(calculatePrice(promoSel('kapping', 4)).total).toBe(17000)
  })
  it('trenzas + soft gel = $20.000', () => {
    expect(calculatePrice(promoSel('soft', 4)).total).toBe(20000)
  })

  it('NO suma automáticamente los precios individuales cuando la promo se aplica', () => {
    const price = calculatePrice(promoSel('semi', 4))
    expect(price.total).not.toBe(12000 + 4 * 2000)
    expect(price.lines.map((l) => l.id)).toEqual(['promo'])
    expect(price.promo?.id).toBe('braids-semi')
    expect(price.estimated).toBe(false)
    expect(price.savings).toBe(5000)
  })

  it('incluye hasta cuatro trenzas: con 1 a 4 se aplica y el precio es el mismo', () => {
    for (const qty of [1, 2, 3, 4]) {
      expect(calculatePrice(promoSel('semi', qty)).total).toBe(15000)
    }
  })

  it('con dos trenzas "en toda la cabeza" la promo también aplica', () => {
    const price = calculatePrice(sel({ nailServiceId: 'kapping', braidMode: 'pair', usePromo: true }))
    expect(price.total).toBe(17000)
  })

  it('con más de cuatro trenzas la promo NO aplica y se suman los precios individuales', () => {
    const selection = promoSel('semi', 5)
    expect(getApplicablePromo(selection)).toBeNull()
    const price = calculatePrice(selection)
    expect(price.promo).toBeNull()
    expect(price.total).toBe(12000 + 5 * 2000)
  })

  it('con trenzas con bucles o con retirado la promo NO aplica', () => {
    expect(getApplicablePromo(sel({ nailServiceId: 'semi', braidMode: 'loops', usePromo: true }))).toBeNull()
    expect(getApplicablePromo(sel({ nailServiceId: 'removal', braidMode: 'individual', usePromo: true }))).toBeNull()
  })

  it('no se aplica si la clienta no la pidió (usePromo = false)', () => {
    const price = calculatePrice(sel({ nailServiceId: 'semi', braidMode: 'individual', braidQuantity: 4 }))
    expect(price.promo).toBeNull()
    expect(price.total).toBe(12000 + 8000)
  })

  it('la promo informa cantidad y tipo de trenza elegidos', () => {
    const price = calculatePrice(promoSel('semi', 3, { braidStyleId: 'cocidas' }))
    expect(price.lines[0].detail).toBe('Semipermanente + 3 trenzas cocidas (incluye hasta 4)')
    expect(calculatePrice(promoSel('semi', 1)).lines[0].detail).toContain('1 trenza ')
  })

  it('el adicional de dijes se suma aparte de la promo', () => {
    const price = calculatePrice(promoSel('semi', 4, { charms: true }))
    expect(price.total).toBe(16000)
    expect(price.lines.map((l) => l.id)).toEqual(['promo', 'charms'])
  })

  it('sugiere la promo solo cuando ahorra dinero', () => {
    const four = getPromoSuggestion(sel({ nailServiceId: 'semi', braidMode: 'individual', braidQuantity: 4 }))
    expect(four?.promo.id).toBe('braids-semi')
    expect(four?.savings).toBe(5000)
    // 12.000 + 2.000 = 14.000 < 15.000: la promo saldría más cara, no se sugiere.
    expect(getPromoSuggestion(sel({ nailServiceId: 'semi', braidMode: 'individual', braidQuantity: 1 }))).toBeNull()
    // si ya está aplicada, tampoco se sugiere
    expect(getPromoSuggestion(promoSel('semi', 4))).toBeNull()
  })
})

describe('needsReferencePhoto', () => {
  it('recuerda la foto cuando hay diseño de uñas o trenzas', () => {
    expect(needsReferencePhoto(sel({ nailServiceId: 'semi' }))).toBe(true)
    expect(needsReferencePhoto(sel({ braidMode: 'loops' }))).toBe(true)
  })
  it('no la pide si es solo retirado o no hay servicios', () => {
    expect(needsReferencePhoto(sel({ nailServiceId: 'removal' }))).toBe(false)
    expect(needsReferencePhoto(emptySelection)).toBe(false)
  })
})
