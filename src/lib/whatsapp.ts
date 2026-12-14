/**
 * Generación del mensaje y del enlace de WhatsApp (wa.me).
 *
 * El mensaje se arma a partir del MISMO desglose de precios que ve la clienta en el resumen
 * (`PriceBreakdown`), para que interfaz, resumen y mensaje nunca se desincronicen.
 *
 * Importante: se trata de una SOLICITUD. Nunca se usan frases como "turno confirmado".
 */
import { business, paymentMethods } from '../config/business'
import { OTHER_TIME, formatDateLongCap, formatTimePreference } from './dates'
import { cleanText, formatARS } from './format'
import { needsReferencePhoto, type OrderSelection, type PriceBreakdown } from './pricing'
import type { PaymentMethodId } from '../config/types'

export interface WhatsAppRequest {
  name: string
  selection: OrderSelection
  price: PriceBreakdown
  date: string
  time: string
  /** Horario propuesto cuando `time` es OTHER_TIME. */
  otherTime?: string
  payment: PaymentMethodId
  notes: string
}

export function buildWhatsAppMessage(req: WhatsAppRequest): string {
  const { price } = req
  const out: string[] = []

  out.push(`¡Hola ${business.owner}! Quiero solicitar un turno en ${business.name}.`)
  out.push('')
  out.push(`*Nombre:* ${cleanText(req.name).replace(/\n/g, ' ')}`)
  out.push('')
  out.push('*Servicios:*')
  for (const line of price.lines) {
    const detail = line.detail ? ` (${line.detail})` : ''
    const estimated = line.estimated ? ' – estimado' : ''
    out.push(`• ${line.label}${detail}: ${formatARS(line.amount)}${estimated}`)
  }
  if (price.promo) {
    out.push(`*Promoción aplicada:* ${price.promo.name} (precio cerrado, no se suman los servicios por separado)`)
  }
  out.push('')
  out.push(`*${price.estimated ? 'Total estimado' : 'Total'}:* ${formatARS(price.total)}`)
  if (price.estimated) {
    out.push('(El precio de las trenzas puede variar según tamaño y cantidad.)')
  }
  out.push('')
  if (req.selection.nailServiceId === 'service') {
    out.push('(Service de soft gel: corresponde si pasaron menos de 21 días desde el soft gel; Magalí lo verifica.)')
    out.push('')
  }
  out.push(`*Fecha preferida:* ${formatDateLongCap(req.date)}`)
  out.push(`*Horario preferido:* ${formatTimePreference(req.time, cleanText(req.otherTime ?? ''))}`)
  if (req.time === OTHER_TIME) out.push('(Ninguno de los horarios habituales me sirve: coordinemos uno distinto.)')
  out.push(`*Método de pago:* ${paymentMethods.find((p) => p.id === req.payment)?.name ?? req.payment}`)

  const notes = cleanText(req.notes)
  if (notes) {
    out.push(`*Observaciones:* ${notes}`)
  }

  if (needsReferencePhoto(req.selection)) {
    out.push('')
    out.push('Te mando por acá la foto de referencia del diseño que quiero.')
  }
  out.push('')
  out.push('Entiendo que esto es una solicitud y que queda sujeta a tu confirmación. ¡Gracias!')

  return out.join('\n')
}


/** Deja solo dígitos del número (sin "+", espacios ni guiones). */
export function sanitizePhone(raw: string): string {
  return raw.replace(/\D/g, '')
}

/**
 * Construye el enlace wa.me. Si el número todavía no está configurado se usa
 * `https://wa.me/?text=…`, que abre WhatsApp para elegir el contacto (no apunta a un número incorrecto).
 */
export function buildWhatsAppUrl(number: string, message: string): string {
  const phone = sanitizePhone(number)
  const text = encodeURIComponent(message)
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`
}

/** Enlace de contacto simple (sin solicitud de turno). */
export function buildContactUrl(message = `¡Hola ${business.owner}! Te escribo desde la página de ${business.name}.`): string {
  return buildWhatsAppUrl(business.whatsapp.number, message)
}

export function isWhatsAppConfigured(): boolean {
  return sanitizePhone(business.whatsapp.number).length >= 8
}
