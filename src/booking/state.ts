/**
 * Estado del configurador de solicitud de turno (reducer puro, testeable).
 * No hay agenda real: la fecha y el horario son PREFERENCIAS que Magalí confirma a mano.
 */
import { bookingRules, braidOptions, promos } from '../config/business'
import type { BraidModeId, BraidStyleId, NailServiceId, PaymentMethodId, PromoId } from '../config/types'
import { OTHER_TIME, isSlotAvailable } from '../lib/dates'
import {
  emptySelection,
  getApplicablePromo,
  getBraidOption,
  getNailService,
  type OrderSelection,
} from '../lib/pricing'
import type { Category, FormErrors, RequestForm, StepId } from '../lib/validation'

export interface BookingState extends RequestForm {
  step: StepId
  /** Panel de "sumar la otra categoría" abierto. */
  extraOpen: boolean
  /** Errores visibles (se muestran al intentar avanzar). */
  errors: FormErrors
  /** La clienta ya abrió WhatsApp con la solicitud. */
  requested: boolean
}

export const initialBookingState: BookingState = {
  category: null,
  selection: emptySelection,
  date: '',
  time: '',
  otherTime: '',
  name: '',
  payment: '',
  notes: '',
  acceptedPolicies: false,
  step: 1,
  extraOpen: false,
  errors: {},
  requested: false,
}

export type Preset =
  | { kind: 'category'; category: Category }
  | { kind: 'nail'; id: NailServiceId }
  | { kind: 'braid'; id: BraidModeId }
  | { kind: 'promo'; id: PromoId }
  | { kind: 'open' }

export type BookingAction =
  | { type: 'preset'; preset: Preset }
  | { type: 'selectCategory'; category: Category }
  | { type: 'selectNail'; id: NailServiceId }
  | { type: 'toggleCharms'; value?: boolean }
  | { type: 'selectBraidMode'; mode: BraidModeId }
  | { type: 'setBraidQuantity'; quantity: number }
  | { type: 'setBraidStyle'; id: BraidStyleId | null }
  | { type: 'selectPromo'; id: PromoId }
  | { type: 'setUsePromo'; value: boolean }
  | { type: 'setExtraOpen'; open: boolean }
  | { type: 'setDate'; date: string; now: Date }
  | { type: 'setTime'; time: string }
  | { type: 'setOtherTime'; value: string }
  | { type: 'setName'; value: string }
  | { type: 'setPayment'; value: PaymentMethodId }
  | { type: 'setNotes'; value: string }
  | { type: 'setAccepted'; value: boolean }
  | { type: 'goTo'; step: StepId }
  | { type: 'setErrors'; errors: FormErrors }
  | { type: 'clearError'; field: keyof FormErrors }
  | { type: 'markRequested' }

function withoutError(errors: FormErrors, ...fields: (keyof FormErrors)[]): FormErrors {
  const next = { ...errors }
  for (const f of fields) delete next[f]
  return next
}

const PROMO_MAX_BRAIDS = Math.max(...promos.map((p) => p.maxBraids))

/** Mantiene coherente la selección: dijes sin servicio compatible, promo no aplicable. */
function normalize(state: BookingState): BookingState {
  let selection = state.selection
  const nail = getNailService(selection.nailServiceId)
  if (selection.charms && !nail?.acceptsCharms) selection = { ...selection, charms: false }
  if (state.category !== 'promo' && selection.usePromo && !getApplicablePromo(selection)) {
    selection = { ...selection, usePromo: false }
  }
  return selection === state.selection ? state : { ...state, selection }
}

function update(state: BookingState, patch: Partial<OrderSelection>, clear: (keyof FormErrors)[] = ['services']): BookingState {
  return normalize({
    ...state,
    selection: { ...state.selection, ...patch },
    errors: withoutError(state.errors, ...clear),
    requested: false,
  })
}

function freshForCategory(state: BookingState, category: Category): BookingState {
  const selection: OrderSelection =
    category === 'promo'
      ? { ...emptySelection, braidMode: 'individual', braidQuantity: PROMO_MAX_BRAIDS, usePromo: true }
      : { ...emptySelection }
  return {
    ...state,
    category,
    selection,
    extraOpen: false,
    step: 1,
    errors: withoutError(state.errors, 'services'),
    requested: false,
  }
}

export function bookingReducer(state: BookingState, action: BookingAction): BookingState {
  switch (action.type) {
    case 'preset': {
      const { preset } = action
      if (preset.kind === 'open') return { ...state, step: state.step }
      if (preset.kind === 'category') return freshForCategory(state, preset.category)
      if (preset.kind === 'nail') {
        const next = freshForCategory(state, 'nails')
        return update(next, { nailServiceId: preset.id })
      }
      if (preset.kind === 'braid') {
        const next = freshForCategory(state, 'braids')
        return bookingReducer(next, { type: 'selectBraidMode', mode: preset.id })
      }
      const next = freshForCategory(state, 'promo')
      return bookingReducer(next, { type: 'selectPromo', id: preset.id })
    }

    case 'selectCategory':
      return state.category === action.category ? state : freshForCategory(state, action.category)

    case 'selectNail':
      return update(state, { nailServiceId: action.id })

    case 'toggleCharms':
      return update(state, { charms: action.value ?? !state.selection.charms })

    case 'selectBraidMode': {
      const option = getBraidOption(action.mode)
      const fixed = option?.quantity?.fixed
      const quantity = fixed ?? Math.max(1, state.selection.braidQuantity)
      return update(state, {
        braidMode: action.mode,
        braidQuantity: quantity,
        braidStyleId: action.mode === 'loops' ? null : state.selection.braidStyleId,
      })
    }

    case 'setBraidQuantity': {
      const option = getBraidOption('individual') ?? braidOptions[0]
      const min = option.quantity?.min ?? 1
      const hardMax = option.quantity?.max ?? bookingRules.maxIndividualBraids
      const max = state.category === 'promo' ? PROMO_MAX_BRAIDS : hardMax
      const quantity = Math.min(max, Math.max(min, Math.round(action.quantity) || min))
      return update(state, { braidQuantity: quantity })
    }

    case 'setBraidStyle':
      return update(state, { braidStyleId: action.id }, [])

    case 'selectPromo': {
      const promo = promos.find((p) => p.id === action.id)
      if (!promo) return state
      const base: BookingState = state.category === 'promo' ? state : freshForCategory(state, 'promo')
      return update(base, {
        nailServiceId: promo.nailServiceId,
        braidMode: 'individual',
        braidQuantity: Math.min(base.selection.braidQuantity, promo.maxBraids),
        usePromo: true,
      })
    }

    case 'setUsePromo': {
      if (action.value && !getApplicablePromo({ ...state.selection, usePromo: true })) return state
      return update(state, { usePromo: action.value })
    }

    case 'setExtraOpen': {
      if (action.open) return { ...state, extraOpen: true }
      // Al quitar la categoría extra se limpian sus campos.
      const patch: Partial<OrderSelection> =
        state.category === 'braids'
          ? { nailServiceId: null, charms: false, usePromo: false }
          : { braidMode: null, braidQuantity: 1, braidStyleId: null, usePromo: false }
      return { ...update(state, patch), extraOpen: false }
    }

    case 'setDate': {
      const keepTime = state.time && (state.time === OTHER_TIME || isSlotAvailable(action.date, state.time, action.now))
      return {
        ...state,
        date: action.date,
        time: keepTime ? state.time : '',
        errors: withoutError(state.errors, 'date', ...(keepTime ? [] : (['time'] as const))),
        requested: false,
      }
    }

    case 'setTime':
      return { ...state, time: action.time, errors: withoutError(state.errors, 'time'), requested: false }

    case 'setOtherTime':
      return { ...state, otherTime: action.value, errors: withoutError(state.errors, 'time'), requested: false }

    case 'setName':
      return { ...state, name: action.value, errors: withoutError(state.errors, 'name'), requested: false }

    case 'setPayment':
      return { ...state, payment: action.value, errors: withoutError(state.errors, 'payment'), requested: false }

    case 'setNotes':
      return { ...state, notes: action.value, errors: withoutError(state.errors, 'notes'), requested: false }

    case 'setAccepted':
      return { ...state, acceptedPolicies: action.value, errors: withoutError(state.errors, 'policies') }

    case 'goTo':
      return { ...state, step: action.step }

    case 'setErrors':
      return { ...state, errors: action.errors }

    case 'clearError':
      return { ...state, errors: withoutError(state.errors, action.field) }

    case 'markRequested':
      return { ...state, requested: true }

    default:
      return state
  }
}
