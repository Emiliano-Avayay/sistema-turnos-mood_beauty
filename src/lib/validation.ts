/**
 * Validación de la solicitud de turno.
 * Funciones puras: reciben el estado del formulario y devuelven errores por campo.
 */
import { bookingRules, paymentMethods } from '../config/business'
import type { PaymentMethodId } from '../config/types'
import { OTHER_TIME, isDateSelectable, isSlotAvailable, parseDateString } from './dates'
import { cleanText } from './format'
import {
  getApplicablePromo,
  getBraidOption,
  isBraidQuantityValid,
  type OrderSelection,
} from './pricing'

export type Category = 'nails' | 'braids' | 'promo'

export interface RequestForm {
  category: Category | null
  selection: OrderSelection
  date: string
  time: string
  /** Detalle del horario cuando `time` es OTHER_TIME. */
  otherTime?: string
  name: string
  payment: PaymentMethodId | ''
  notes: string
  acceptedPolicies: boolean
}

export type FieldKey = 'services' | 'date' | 'time' | 'name' | 'payment' | 'notes' | 'policies'
export type FormErrors = Partial<Record<FieldKey, string>>

export type StepId = 1 | 2 | 3 | 4

/** Campos que valida cada paso. */
export const stepFields: Record<StepId, FieldKey[]> = {
  1: ['services'],
  2: ['date', 'time'],
  3: ['name', 'payment', 'notes'],
  4: ['policies'],
}

export function stepOfField(field: FieldKey): StepId {
  for (const step of [1, 2, 3, 4] as StepId[]) {
    if (stepFields[step].includes(field)) return step
  }
  return 1
}

const NAME_WORD = /^[\p{L}][\p{L}'’.-]*$/u

export function validateName(raw: string): string | null {
  const name = cleanText(raw).replace(/\n/g, ' ')
  if (!name) return 'Ingresá tu nombre y apellido.'
  if (name.length > 60) return 'El nombre es demasiado largo (máximo 60 caracteres).'
  const words = name.split(' ').filter(Boolean)
  if (words.length < 2) return 'Ingresá nombre y apellido.'
  if (!words.every((w) => NAME_WORD.test(w) && w.replace(/[^\p{L}]/gu, '').length >= 1)) {
    return 'Usá solo letras en tu nombre y apellido.'
  }
  return null
}

export function validateServices(form: Pick<RequestForm, 'category' | 'selection'>): string | null {
  const { category, selection } = form
  if (!category) return 'Elegí qué te querés hacer: uñas, trenzas o una promo.'

  const hasNails = selection.nailServiceId !== null
  const hasBraids = selection.braidMode !== null

  if (category === 'promo') {
    if (!hasNails) return 'Elegí una promoción.'
    if (!selection.usePromo || !getApplicablePromo(selection)) {
      return 'La promoción incluye hasta 4 trenzas. Ajustá la cantidad.'
    }
    return null
  }
  if (category === 'nails' && !hasNails) return 'Elegí un servicio de uñas.'
  if (category === 'braids' && !hasBraids) return 'Elegí una opción de trenzas.'
  if (hasBraids) {
    const option = getBraidOption(selection.braidMode)
    if (option && !isBraidQuantityValid(selection)) return 'Revisá la cantidad de trenzas.'
  }
  return null
}

export function validateRequest(form: RequestForm, now: Date): FormErrors {
  const errors: FormErrors = {}

  const services = validateServices(form)
  if (services) errors.services = services

  if (!form.date) {
    errors.date = 'Elegí una fecha preferida.'
  } else if (!parseDateString(form.date)) {
    errors.date = 'La fecha no es válida.'
  } else if (!isDateSelectable(form.date, now)) {
    errors.date = `Elegí una fecha de lunes a sábado, con al menos ${bookingRules.minLeadHours} horas de anticipación y hasta ${bookingRules.maxAdvanceDays} días.`
  }

  if (!form.time) {
    errors.time = 'Elegí un horario preferido.'
  } else if (form.time === OTHER_TIME) {
    if (cleanText(form.otherTime ?? '').length < 2) errors.time = 'Escribí qué horario te vendría bien.'
  } else if (!errors.date && !isSlotAvailable(form.date, form.time, now)) {
    errors.time = 'Ese horario ya no se puede solicitar. Elegí otro.'
  }

  const nameError = validateName(form.name)
  if (nameError) errors.name = nameError

  if (!paymentMethods.some((p) => p.id === form.payment)) {
    errors.payment = 'Elegí un método de pago: efectivo o transferencia.'
  }

  if (cleanText(form.notes).length > bookingRules.maxNotesLength) {
    errors.notes = `Las observaciones no pueden superar los ${bookingRules.maxNotesLength} caracteres.`
  }

  if (!form.acceptedPolicies) {
    errors.policies = 'Para continuar, aceptá las políticas.'
  }

  return errors
}

/** Valida solo los campos de un paso. */
export function validateStep(step: StepId, form: RequestForm, now: Date): FormErrors {
  const all = validateRequest(form, now)
  const errors: FormErrors = {}
  for (const field of stepFields[step]) {
    const message = all[field]
    if (message) errors[field] = message
  }
  return errors
}

export function firstInvalidStep(errors: FormErrors): StepId | null {
  for (const step of [1, 2, 3, 4] as StepId[]) {
    if (stepFields[step].some((f) => errors[f])) return step
  }
  return null
}
