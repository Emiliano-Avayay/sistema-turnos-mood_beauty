import { describe, expect, it } from 'vitest'
import { buildContactUrl, buildWhatsAppUrl, isWhatsAppConfigured } from '../lib/whatsapp'
import { business } from './business'

describe('datos de contacto', () => {
  it('WhatsApp: número internacional correcto y consistente con el nacional', () => {
    expect(business.whatsapp.number).toBe('5493492225519')
    expect(business.whatsapp.number).toBe(`549${business.whatsapp.nationalNumber}`)
    expect(isWhatsAppConfigured()).toBe(true)
  })

  it('los enlaces de WhatsApp usan el destinatario configurado', () => {
    expect(buildContactUrl().startsWith('https://wa.me/5493492225519?text=')).toBe(true)
    expect(buildWhatsAppUrl(business.whatsapp.number, 'x')).toBe('https://wa.me/5493492225519?text=x')
  })

  it('Instagram: usuario y URL coinciden', () => {
    expect(business.instagram.handle).toBe('mood._beauty.mv')
    expect(business.instagram.url).toBe('https://www.instagram.com/mood._beauty.mv/')
    expect(business.instagram.url).toContain(business.instagram.handle)
  })
})
