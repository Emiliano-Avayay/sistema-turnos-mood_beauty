import { describe, expect, it } from 'vitest'
import { emptySelection } from './pricing'
import {
  firstInvalidStep,
  validateName,
  validateRequest,
  validateServices,
  validateStep,
  type RequestForm,
} from './validation'

const NOW = new Date('2026-01-26T12:00:00-03:00')

const valid = (patch: Partial<RequestForm> = {}): RequestForm => ({
  category: 'nails',
  selection: { ...emptySelection, nailServiceId: 'semi' },
  date: '2026-01-28',
  time: '15:00',
  name: 'Camila Pérez',
  payment: 'transferencia',
  notes: '',
  acceptedPolicies: true,
  ...patch,
})

describe('validateName', () => {
  it('acepta nombre y apellido', () => {
    expect(validateName('Camila Pérez')).toBeNull()
    expect(validateName("  María   José  O'Connor ")).toBeNull()
    expect(validateName('Ana-Paula Núñez')).toBeNull()
  })
  it('rechaza vacío, una sola palabra o caracteres inválidos', () => {
    expect(validateName('')).toBeTruthy()
    expect(validateName('   ')).toBeTruthy()
    expect(validateName('Camila')).toBeTruthy()
    expect(validateName('Cami123 Perez')).toBeTruthy()
    expect(validateName('<b>Hola</b> Mundo')).toBeTruthy()
  })
  it('rechaza nombres demasiado largos', () => {
    expect(validateName('A'.repeat(40) + ' ' + 'B'.repeat(40))).toBeTruthy()
  })
})

describe('validateServices', () => {
  it('exige elegir una categoría', () => {
    expect(validateServices({ category: null, selection: emptySelection })).toBeTruthy()
  })
  it('exige un servicio de la categoría elegida', () => {
    expect(validateServices({ category: 'nails', selection: emptySelection })).toBeTruthy()
    expect(validateServices({ category: 'braids', selection: emptySelection })).toBeTruthy()
    expect(validateServices({ category: 'promo', selection: emptySelection })).toBeTruthy()
  })
  it('acepta uñas, trenzas y combinaciones', () => {
    expect(validateServices(valid())).toBeNull()
    expect(
      validateServices({ category: 'braids', selection: { ...emptySelection, braidMode: 'loops' } }),
    ).toBeNull()
    expect(
      validateServices({
        category: 'nails',
        selection: { ...emptySelection, nailServiceId: 'soft', braidMode: 'individual', braidQuantity: 3 },
      }),
    ).toBeNull()
  })
  it('la promo exige una configuración aplicable (hasta 4 trenzas)', () => {
    const base = { ...emptySelection, nailServiceId: 'semi' as const, braidMode: 'individual' as const, usePromo: true }
    expect(validateServices({ category: 'promo', selection: { ...base, braidQuantity: 4 } })).toBeNull()
    expect(validateServices({ category: 'promo', selection: { ...base, braidQuantity: 5 } })).toBeTruthy()
  })
  it('rechaza cantidades de trenzas fuera de rango', () => {
    expect(
      validateServices({ category: 'braids', selection: { ...emptySelection, braidMode: 'individual', braidQuantity: 0 } }),
    ).toBeTruthy()
  })
})

describe('validateRequest', () => {
  it('una solicitud completa es válida', () => {
    expect(validateRequest(valid(), NOW)).toEqual({})
  })

  it('reporta todos los campos obligatorios faltantes', () => {
    const errors = validateRequest(
      valid({ category: null, date: '', time: '', name: '', payment: '', acceptedPolicies: false }),
      NOW,
    )
    expect(Object.keys(errors).sort()).toEqual(['date', 'name', 'payment', 'policies', 'services', 'time'])
  })

  it('rechaza fechas pasadas, domingos y fuera de la ventana', () => {
    expect(validateRequest(valid({ date: '2026-01-25' }), NOW).date).toBeTruthy()
    expect(validateRequest(valid({ date: '2026-02-01' }), NOW).date).toBeTruthy()
    expect(validateRequest(valid({ date: '2026-04-01' }), NOW).date).toBeTruthy()
    expect(validateRequest(valid({ date: 'mañana' }), NOW).date).toBeTruthy()
  })

  it('rechaza horarios con menos de 5 horas de anticipación', () => {
    expect(validateRequest(valid({ date: '2026-01-26', time: '15:00' }), NOW).time).toBeTruthy()
    expect(validateRequest(valid({ date: '2026-01-26', time: '18:00' }), NOW).time).toBeUndefined()
  })

  it('rechaza horarios que no son habituales', () => {
    expect(validateRequest(valid({ time: '10:30' }), NOW).time).toBeTruthy()
  })

  it('solo acepta efectivo o transferencia', () => {
    expect(validateRequest(valid({ payment: 'efectivo' }), NOW).payment).toBeUndefined()
    expect(validateRequest(valid({ payment: 'tarjeta' as never }), NOW).payment).toBeTruthy()
  })

  it('limita el largo de las observaciones', () => {
    expect(validateRequest(valid({ notes: 'a'.repeat(400) }), NOW).notes).toBeUndefined()
    expect(validateRequest(valid({ notes: 'a'.repeat(401) }), NOW).notes).toBeTruthy()
  })

  it('exige aceptar las políticas', () => {
    expect(validateRequest(valid({ acceptedPolicies: false }), NOW).policies).toBeTruthy()
  })
})

describe('otro horario a coordinar', () => {
  it('acepta "otro horario" con detalle', () => {
    expect(validateRequest(valid({ time: 'otro', otherTime: 'después de las 20 hs' }), NOW)).toEqual({})
  })
  it('exige escribir el horario propuesto', () => {
    expect(validateRequest(valid({ time: 'otro', otherTime: ' ' }), NOW).time).toMatch(/horario/)
  })
})

describe('validación por pasos', () => {
  it('valida solo los campos del paso', () => {
    const form = valid({ name: '', acceptedPolicies: false })
    expect(validateStep(1, form, NOW)).toEqual({})
    expect(validateStep(2, form, NOW)).toEqual({})
    expect(Object.keys(validateStep(3, form, NOW))).toEqual(['name'])
    expect(Object.keys(validateStep(4, form, NOW))).toEqual(['policies'])
  })

  it('encuentra el primer paso con errores', () => {
    expect(firstInvalidStep({})).toBeNull()
    expect(firstInvalidStep({ policies: 'x', name: 'x' })).toBe(3)
    expect(firstInvalidStep({ services: 'x', policies: 'x' })).toBe(1)
  })
})
