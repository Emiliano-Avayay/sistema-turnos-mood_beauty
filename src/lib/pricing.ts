/**
 * Cálculo de precios del configurador.
 *
 * Reglas clave:
 *  - Las trenzas (fuera de promoción) son un precio ESTIMADO: pueden variar por tamaño y cantidad.
 *  - Si se selecciona una promoción aplicable, el precio es el de la promoción y NO se suman
 *    los precios individuales de uñas y trenzas. El adicional de dijes se suma aparte.
 *  - Las promociones incluyen hasta 4 trenzas.
 */
import {
  braidOptions,
  braidStyles,
  nailAddon,
  nailServices,
  promos,
} from '../config/business'
import type {
  BraidModeId,
  BraidOption,
  BraidStyleId,
  NailService,
  NailServiceId,
  Promo,
} from '../config/types'
import { formatARS } from './format'

export interface OrderSelection {
  nailServiceId: NailServiceId | null
  /** Adicional de dijes / perlas / strass (por diseño completo). */
  charms: boolean
  braidMode: BraidModeId | null
  /** Cantidad de trenzas individuales (solo aplica a `individual`). */
  braidQuantity: number
  braidStyleId: BraidStyleId | null
  /** El usuario pidió aplicar una promoción (se aplica solo si corresponde). */
  usePromo: boolean
}

export const emptySelection: OrderSelection = {
  nailServiceId: null,
  charms: false,
  braidMode: null,
  braidQuantity: 1,
  braidStyleId: null,
  usePromo: false,
}

export interface PriceLine {
  id: 'nail' | 'braids' | 'charms' | 'promo'
  label: string
  detail?: string
  amount: number
  /** `true` si el monto es estimado (puede variar). */
  estimated: boolean
}

export interface PriceBreakdown {
  lines: PriceLine[]
  total: number
  /** `true` si el total incluye algún monto estimado. */
  estimated: boolean
  /** Promoción efectivamente aplicada, si hay. */
  promo: Promo | null
  /** Ahorro de la promoción respecto de sumar precios individuales. */
  savings: number
  hasServices: boolean
}

export function getNailService(id: NailServiceId | null): NailService | undefined {
  return id ? nailServices.find((s) => s.id === id) : undefined
}

export function getBraidOption(id: BraidModeId | null): BraidOption | undefined {
  return id ? braidOptions.find((b) => b.id === id) : undefined
}

export function getBraidStyleName(id: BraidStyleId | null): string | undefined {
  return id ? braidStyles.find((s) => s.id === id)?.name : undefined
}

export function getPromoById(id: string): Promo | undefined {
  return promos.find((p) => p.id === id)
}

export function getPromoForNail(id: NailServiceId | null): Promo | undefined {
  return id ? promos.find((p) => p.nailServiceId === id) : undefined
}

/** Cantidad efectiva de trenzas (null si no está definida, p. ej. "con bucles"). */
export function getBraidCount(sel: OrderSelection): number | null {
  const option = getBraidOption(sel.braidMode)
  if (!option) return null
  if (option.billing === 'flat') return null
  const fixed = option.quantity?.fixed
  if (fixed !== undefined) return fixed
  return sel.braidQuantity
}

export function isBraidQuantityValid(sel: OrderSelection): boolean {
  const option = getBraidOption(sel.braidMode)
  if (!option) return false
  if (!option.quantity) return true
  const { min, max, fixed } = option.quantity
  if (fixed !== undefined) return true
  return Number.isInteger(sel.braidQuantity) && sel.braidQuantity >= min && sel.braidQuantity <= max
}

/** Promoción aplicable a la selección actual (independiente de `usePromo`). */
export function getApplicablePromo(sel: OrderSelection): Promo | null {
  const promo = getPromoForNail(sel.nailServiceId)
  if (!promo) return null
  const option = getBraidOption(sel.braidMode)
  if (!option || option.billing !== 'perUnit') return null
  if (!isBraidQuantityValid(sel)) return null
  const count = getBraidCount(sel)
  if (count === null || count < 1 || count > promo.maxBraids) return null
  return promo
}

function pluralTrenzas(n: number): string {
  return `${n} ${n === 1 ? 'trenza' : 'trenzas'}`
}

function nailLine(sel: OrderSelection): PriceLine | null {
  const service = getNailService(sel.nailServiceId)
  if (!service) return null
  return { id: 'nail', label: service.name, amount: service.price, estimated: false }
}

function braidLine(sel: OrderSelection): PriceLine | null {
  const option = getBraidOption(sel.braidMode)
  if (!option || !isBraidQuantityValid(sel)) return null
  const styleName = getBraidStyleName(sel.braidStyleId)
  const parts: string[] = []
  if (styleName && option.billing !== 'flat') parts.push(styleName)

  if (option.billing === 'flat') {
    return { id: 'braids', label: option.name, detail: parts.join(' · ') || undefined, amount: option.price, estimated: true }
  }
  const count = getBraidCount(sel) ?? 1
  parts.push(`${option.priceFrom ? 'desde ' : ''}${formatARS(option.price)} c/u`)
  const label =
    option.id === 'pair' ? option.name : `${option.name} × ${count}`
  return { id: 'braids', label, detail: parts.join(' · '), amount: option.price * count, estimated: true }
}

function charmsLine(sel: OrderSelection): PriceLine | null {
  const service = getNailService(sel.nailServiceId)
  if (!sel.charms || !service?.acceptsCharms) return null
  return {
    id: 'charms',
    label: nailAddon.name,
    detail: nailAddon.unitLabel,
    amount: nailAddon.price,
    estimated: false,
  }
}

export function calculatePrice(sel: OrderSelection): PriceBreakdown {
  const nail = nailLine(sel)
  const braids = braidLine(sel)
  const charms = charmsLine(sel)
  const individualSum = (nail?.amount ?? 0) + (braids?.amount ?? 0)

  const applicable = sel.usePromo ? getApplicablePromo(sel) : null
  const lines: PriceLine[] = []
  let savings = 0

  if (applicable) {
    const count = getBraidCount(sel) ?? 0
    const nailName = getNailService(applicable.nailServiceId)?.name ?? ''
    const styleName = getBraidStyleName(sel.braidStyleId)
    const braidsText = `${pluralTrenzas(count)}${styleName ? ` ${styleName.toLowerCase()}` : ''}`
    lines.push({
      id: 'promo',
      label: `Promo: ${applicable.name}`,
      detail: `${nailName} + ${braidsText} (incluye hasta ${applicable.maxBraids})`,
      amount: applicable.price,
      estimated: false,
    })
    savings = Math.max(0, individualSum - applicable.price)
  } else {
    if (nail) lines.push(nail)
    if (braids) lines.push(braids)
  }
  if (charms) lines.push(charms)

  const total = lines.reduce((sum, l) => sum + l.amount, 0)
  return {
    lines,
    total,
    estimated: lines.some((l) => l.estimated),
    promo: applicable,
    savings,
    hasServices: lines.length > 0,
  }
}

export interface PromoSuggestion {
  promo: Promo
  savings: number
}

/** Sugiere una promoción si la selección la admite y conviene (ahorro > 0). No la aplica sola. */
export function getPromoSuggestion(sel: OrderSelection): PromoSuggestion | null {
  if (sel.usePromo) return null
  const promo = getApplicablePromo(sel)
  if (!promo) return null
  const nail = nailLine(sel)
  const braids = braidLine(sel)
  const savings = (nail?.amount ?? 0) + (braids?.amount ?? 0) - promo.price
  return savings > 0 ? { promo, savings } : null
}

/** ¿Corresponde recordar que se envíe la foto de referencia? (no si es solo "Retirado"). */
export function needsReferencePhoto(sel: OrderSelection): boolean {
  const hasBraids = sel.braidMode !== null
  const hasDesignNails = sel.nailServiceId !== null && sel.nailServiceId !== 'removal'
  return hasBraids || hasDesignNails
}
