import { describe, expect, it } from 'vitest'
import { formatARS } from './format'
import { calculatePrice, emptySelection, type OrderSelection } from './pricing'
import { buildWhatsAppMessage, buildWhatsAppUrl, sanitizePhone, type WhatsAppRequest } from './whatsapp'

const make = (selection: Partial<OrderSelection>, patch: Partial<WhatsAppRequest> = {}): WhatsAppRequest => {
  const sel = { ...emptySelection, ...selection }
  return {
    name: 'Camila Pérez',
    selection: sel,
    price: calculatePrice(sel),
    date: '2026-01-28',
    time: '15:00',
    payment: 'transferencia',
    notes: '',
    ...patch,
  }
}

describe('buildWhatsAppUrl', () => {
  it('arma un enlace wa.me con el número limpio y el texto codificado', () => {
    const url = buildWhatsAppUrl('+54 9 387 000-0000', 'Hola & chau? 50% ñandú\nlínea 2')
    expect(url.startsWith('https://wa.me/5493870000000?text=')).toBe(true)
    expect(decodeURIComponent(url.split('?text=')[1])).toBe('Hola & chau? 50% ñandú\nlínea 2')
    expect(url).not.toContain(' ')
    expect(url).not.toContain('\n')
  })

  it('sin número configurado abre WhatsApp para elegir contacto (no apunta a un número inventado)', () => {
    expect(buildWhatsAppUrl('', 'Hola')).toBe('https://wa.me/?text=Hola')
  })

  it('sanitiza el número', () => {
    expect(sanitizePhone('+54 (9) 387-000 0000')).toBe('5493870000000')
  })
})

describe('buildWhatsAppMessage', () => {
  it('incluye saludo, nombre, servicios, total, fecha, horario y pago', () => {
    const msg = buildWhatsAppMessage(make({ nailServiceId: 'semi' }))
    expect(msg).toContain('¡Hola Magalí!')
    expect(msg).toContain('Camila Pérez')
    expect(msg).toContain('Semipermanente: $12.000')
    expect(msg).toContain('*Total:* $12.000')
    expect(msg).toContain('Miércoles 28 de enero')
    expect(msg).toContain('15:00 hs')
    expect(msg).toContain('Transferencia')
  })

  it('refleja cantidades y marca el precio de trenzas como estimado', () => {
    const msg = buildWhatsAppMessage(make({ braidMode: 'individual', braidQuantity: 3, braidStyleId: 'cocidas' }))
    expect(msg).toContain('Trenzas individuales × 3')
    expect(msg).toContain('Cocidas')
    expect(msg).toContain('$6.000 – estimado')
    expect(msg).toContain('*Total estimado:* $6.000')
    expect(msg).toContain('puede variar según tamaño y cantidad')
  })

  it('incluye adicionales', () => {
    const msg = buildWhatsAppMessage(make({ nailServiceId: 'soft', charms: true }))
    expect(msg).toContain('Dijes, perlas o strass')
    expect(msg).toContain('*Total:* $17.000')
  })

  it('informa la promoción aplicada sin sumar los servicios por separado', () => {
    const msg = buildWhatsAppMessage(
      make({ nailServiceId: 'semi', braidMode: 'individual', braidQuantity: 4, usePromo: true }),
    )
    expect(msg).toContain('Promoción aplicada:* Trenzas + semipermanente')
    expect(msg).toContain('*Total:* $15.000')
    expect(msg).not.toContain('$20.000')
    expect(msg).not.toContain('Semipermanente: $12.000')
  })

  it('incluye observaciones solo si hay', () => {
    expect(buildWhatsAppMessage(make({ nailServiceId: 'semi' }))).not.toContain('Observaciones')
    const msg = buildWhatsAppMessage(make({ nailServiceId: 'semi' }, { notes: 'Soy alérgica al látex' }))
    expect(msg).toContain('*Observaciones:* Soy alérgica al látex')
  })

  it('recuerda enviar la foto de referencia cuando corresponde', () => {
    expect(buildWhatsAppMessage(make({ nailServiceId: 'semi' }))).toContain('foto de referencia')
    expect(buildWhatsAppMessage(make({ braidMode: 'loops' }))).toContain('foto de referencia')
    expect(buildWhatsAppMessage(make({ nailServiceId: 'removal' }))).not.toContain('foto de referencia')
  })

  it('nunca afirma que el turno está confirmado', () => {
    const msg = buildWhatsAppMessage(make({ nailServiceId: 'semi' })).toLowerCase()
    expect(msg).not.toContain('turno confirmado')
    expect(msg).not.toContain('reserva exitosa')
    expect(msg).toContain('solicitud')
  })

  it('los montos del mensaje coinciden con el desglose calculado', () => {
    const request = make({ nailServiceId: 'kapping', charms: true, braidMode: 'pair', braidStyleId: 'laterales' })
    const msg = buildWhatsAppMessage(request)
    for (const line of request.price.lines) {
      expect(msg).toContain(line.label)
      expect(msg).toContain(formatARS(line.amount))
    }
    expect(msg).toContain(formatARS(request.price.total))
    expect(request.price.total).toBe(14000 + 1000 + 6000)
  })

  it('informa cuando la clienta pide coordinar otro horario', () => {
    const msg = buildWhatsAppMessage(make({ nailServiceId: 'semi' }, { time: 'otro', otherTime: 'después de las 20' }))
    expect(msg).toContain('*Horario preferido:* Otro horario a coordinar: después de las 20')
    expect(msg).toContain('coordinemos uno distinto')
  })
})
