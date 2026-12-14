/**
 * Prueba de punta a punta del configurador (Playwright). NO envía mensajes reales:
 * las navegaciones a wa.me se abortan; solo se inspecciona el enlace generado.
 * Uso:  npm run build && npm run preview &   →   npm run e2e
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { BASE_URL, launch, newPage } from './browser.mjs'

const OUT = 'docs/screenshots'
fs.mkdirSync(OUT, { recursive: true })
const browser = await launch()
const log = (msg) => console.log(`✓ ${msg}`)
const booking = (page) => page.locator('#reservar')

async function totalText(page) {
  const summary = page.locator('[data-testid=order-total]:visible').first()
  if (await summary.count()) return (await summary.innerText()).trim()
  return (await page.getByTestId('bar-total').innerText()).trim()
}

async function runFlow(name, viewport) {
  const { page, context, problems } = await newPage(browser, viewport)
  await page.goto(BASE_URL)
  await page.evaluate(() => document.fonts.ready)
  const shot = async (label) => { await page.waitForTimeout(450); return page.screenshot({ path: `${OUT}/flujo-${name}-${label}.png` }) }

  // 1) Desde Servicios → promo precargada
  await page.getByRole('button', { name: 'Elegir promo Trenzas + semipermanente' }).click()
  await page.waitForFunction(() => Math.abs(document.getElementById('reservar').getBoundingClientRect().top - 76) < 24, null, { timeout: 5000 })
  assert.equal(await totalText(page), '$15.000')
  log(`[${name}] promo semi + 4 trenzas = $15.000 (no suma precios individuales)`)

  // 2) 3 trenzas, tipo cocidas, dijes
  await page.getByRole('button', { name: 'Una menos' }).click()
  await booking(page).getByText('Cocidas', { exact: true }).click()
  await booking(page).getByText(/Sumar dijes, perlas o strass/).click()
  assert.equal(await totalText(page), '$16.000')
  await shot('1-servicio')
  log(`[${name}] promo + dijes = $16.000`)

  // 3) Paso fecha: validación y selección
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('heading', { name: /Fecha y horario/ }).waitFor()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText('Elegí una fecha preferida.').waitFor()
  log(`[${name}] no deja avanzar sin fecha`)

  assert.equal(await page.getByRole('button', { name: /^domingo 25 de enero/ }).isDisabled(), true, 'fecha pasada bloqueada')
  assert.equal(await page.getByRole('button', { name: /^lunes 19 de enero/ }).isDisabled(), true, 'otra fecha pasada bloqueada')
  await page.getByRole('button', { name: 'Mes siguiente' }).click()
  assert.equal(await page.getByRole('button', { name: /^domingo 1 de febrero/ }).isDisabled(), true, 'domingo bloqueado')
  assert.equal(await page.getByRole('button', { name: /^sábado 7 de febrero/ }).isDisabled(), false, 'sábado habilitado')
  await page.getByRole('button', { name: 'Mes anterior' }).click()
  log(`[${name}] domingos y fechas pasadas deshabilitados`)

  // Hoy (lunes 26, 12:00): solo 18:00 cumple las 5 h de anticipación
  await page.getByRole('button', { name: /^lunes 26 de enero/ }).click()
  const disabledToday = await page.locator('input[type=radio]:disabled').count()
  assert.equal(disabledToday, 4, 'hoy solo queda 18:00')
  log(`[${name}] anticipación mínima de 5 h: hoy solo queda 18:00`)

  await page.getByRole('button', { name: /^miércoles 28 de enero/ }).click()
  await booking(page).getByText('14:00', { exact: true }).click()
  await shot('2-fecha')

  // "Otro horario": pide el detalle y vuelve a un horario habitual
  await booking(page).getByText('Otro horario', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText('Escribí qué horario te vendría bien.').waitFor()
  await page.getByLabel('¿Qué horario te vendría bien?').fill('después de las 20 hs')
  await page.getByText('Otro horario a coordinar: después de las 20 hs').locator('visible=true').first().waitFor()
  await shot('2b-otro-horario')
  log(`[${name}] "Otro horario": exige detalle y lo muestra`)
  await booking(page).getByText('14:00', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()

  // 4) Datos
  await page.getByRole('heading', { name: 'Tus datos' }).waitFor()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText('Ingresá tu nombre y apellido.').waitFor()
  await page.getByText('Elegí un método de pago: efectivo o transferencia.').waitFor()
  await page.getByLabel('Nombre y apellido').fill('Camila')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByText('Ingresá nombre y apellido.').waitFor()
  await page.getByLabel('Nombre y apellido').fill('Camila Pérez')
  await booking(page).getByText('Transferencia', { exact: true }).click()
  await page.getByLabel(/Observaciones/).fill('Quiero un diseño con cerezas 🍒 & moños')
  await shot('3-datos')
  await page.getByRole('button', { name: 'Continuar' }).click()
  log(`[${name}] validaciones de nombre y pago`)

  // 5) Revisión: políticas obligatorias y enlace
  await page.getByRole('heading', { name: /Revisá y solicitá/ }).waitFor()
  const cta = page.getByTestId('whatsapp-cta')
  assert.equal(await cta.getAttribute('href'), '#', 'sin políticas aceptadas no hay enlace')
  await cta.click()
  await page.getByText('Para continuar, aceptá las políticas.').waitFor()
  log(`[${name}] no se genera el enlace sin aceptar políticas`)

  await page.getByText(/Leí y acepto las políticas/).click()
  const href = await cta.getAttribute('href')
  assert.ok(href.startsWith('https://wa.me/5493492225519?text='), 'enlace wa.me con el destinatario correcto')
  const message = decodeURIComponent(href.split('?text=')[1])
  for (const expected of [
    '¡Hola Magalí!', 'Camila Pérez', 'Promo: Trenzas + semipermanente', '3 trenzas cocidas', 'Dijes, perlas o strass',
    '*Total:* $16.000', 'Miércoles 28 de enero', '14:00 hs', 'Transferencia', 'cerezas 🍒 & moños', 'foto de referencia', 'solicitud',
  ]) assert.ok(message.includes(expected), `el mensaje debe incluir «${expected}»`)
  assert.ok(!/turno confirmado|reserva exitosa/i.test(message))
  assert.equal(await totalText(page), '$16.000', 'el resumen coincide con el mensaje')
  assert.equal(await page.getByTestId('whatsapp-cta').innerText(), 'Solicitar turno por WhatsApp')
  await shot('4-revision')
  fs.writeFileSync(`${OUT}/mensaje-whatsapp-${name}.txt`, message + '\n')
  log(`[${name}] mensaje de WhatsApp coincide con el resumen ($16.000)`)

  await cta.click()
  await page.getByText('Se abrió WhatsApp con tu solicitud.').waitFor()
  log(`[${name}] aviso post-envío sin afirmar confirmación`)

  assert.deepEqual(problems, [], 'sin errores de consola')
  await context.close()
}

async function runCustomFlow() {
  const { page, context, problems } = await newPage(browser, { width: 390, height: 844 })
  await page.goto(BASE_URL)
  await page.getByRole('button', { name: 'Elegir: Soft gel' }).click()
  await page.waitForTimeout(1200)
  assert.equal(await totalText(page), '$16.000')
  await page.getByRole('button', { name: /Sumar trenzas a tu turno/ }).click()
  await booking(page).getByText('Trenzas individuales', { exact: true }).click()
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Una más' }).click() // 4 trenzas
  assert.equal(await totalText(page), '$24.000')
  assert.ok(await page.getByText(/Hay una promo para tu combinación/).isVisible())
  log('[custom] soft gel + 4 trenzas sin promo = $24.000 y se sugiere la promo')
  await page.getByRole('button', { name: 'Aplicar promo' }).click()
  assert.equal(await totalText(page), '$20.000')
  await page.getByRole('button', { name: 'Una más' }).click() // 5 trenzas → promo deja de aplicar
  assert.equal(await totalText(page), '$26.000')
  log('[custom] con 5 trenzas la promo deja de aplicar → $26.000')
  assert.deepEqual(problems, [])
  await context.close()
}

async function runUi() {
  const { page, context, problems } = await newPage(browser, { width: 390, height: 844 })
  await page.goto(BASE_URL)
  await page.evaluate(() => document.fonts.ready)

  // Menú móvil
  const toggle = page.locator('button[aria-controls=menu-movil]')
  await toggle.click()
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true')
  assert.ok(await page.getByRole('navigation', { name: 'Menú móvil' }).isVisible())
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/menu-movil-390.png` })
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('navigation', { name: 'Menú móvil' }).count(), 0, 'Escape cierra el menú')
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  await page.getByRole('navigation', { name: 'Menú móvil' }).getByRole('link', { name: 'Galería' }).click()
  assert.equal(await page.getByRole('navigation', { name: 'Menú móvil' }).count(), 0, 'elegir un enlace cierra el menú')
  log('[ui] menú móvil: abre, cierra con Escape y al navegar')

  // Galería: filtros y ampliación
  const gallery = page.locator('#galeria')
  await gallery.getByRole('button', { name: 'Trenzas', exact: true }).click()
  assert.equal(await gallery.locator('ul > li').count(), 2, 'el filtro Trenzas muestra 2')
  await gallery.getByRole('button', { name: 'Uñas', exact: true }).click()
  assert.equal(await gallery.locator('ul > li').count(), 4, 'el filtro Uñas muestra 4')
  await gallery.getByRole('button', { name: 'Todo', exact: true }).click()
  assert.equal(await gallery.locator('ul > li').count(), 6, 'Todo muestra las 6 fotos reales')
  assert.equal(await page.getByText(/foto pendiente/i).count(), 0, 'no hay carteles de foto pendiente')
  await gallery.getByRole('button', { name: /Ampliar foto/ }).first().click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  const first = await dialog.getAttribute('aria-label')
  await page.keyboard.press('ArrowRight')
  assert.notEqual(await dialog.getAttribute('aria-label'), first, 'flecha derecha cambia de foto')
  await page.waitForTimeout(200)
  await page.screenshot({ path: `${OUT}/galeria-ampliada-390.png` })
  await page.keyboard.press('Escape')
  assert.equal(await page.getByRole('dialog').count(), 0, 'Escape cierra la foto')
  log('[ui] galería: filtros, ampliación, navegación y cierre')

  // Accesos rápidos del hero
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.getByRole('link', { name: 'Trenzas', exact: true }).first().click()
  await page.waitForFunction(() => document.getElementById('servicios-trenzas').getBoundingClientRect().top < 160)
  log('[ui] acceso directo "Trenzas" lleva a la sección')

  // Enlaces externos: WhatsApp (contacto, pie, menú) e Instagram con el destino correcto
  const hrefs = await page.evaluate(() => [...document.querySelectorAll('a[href^="https://wa.me"], a[href*="instagram.com"]')].map((a) => [a.getAttribute('href'), a.getAttribute('target'), a.getAttribute('rel')]))
  assert.ok(hrefs.length >= 4, 'hay enlaces de WhatsApp e Instagram')
  for (const [h, t, r] of hrefs) {
    if (h.includes('wa.me')) assert.ok(h.startsWith('https://wa.me/5493492225519?text='), h)
    else assert.equal(h, 'https://www.instagram.com/mood._beauty.mv/')
    assert.equal(t, '_blank'); assert.ok(r.includes('noopener'))
  }
  log(`[ui] ${hrefs.length} enlaces externos con destino correcto, _blank y noopener`)
  assert.deepEqual(problems, [])
  await context.close()
}

try {
  await runUi()
  await runFlow('mobile-320', { width: 320, height: 640 })
  await runFlow('mobile-390', { width: 390, height: 844 })
  await runFlow('desktop-1440', { width: 1440, height: 900 })
  await runCustomFlow()
  console.log('\nTodas las pruebas de punta a punta pasaron.')
} catch (error) {
  console.error('\n✗ Falló la prueba:', error.message)
  process.exitCode = 1
} finally {
  await browser.close()
}
