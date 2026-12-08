/**
 * Auditoría de accesibilidad automática (axe-core) en estados clave de la página.
 * Uso:  npm run build && npm run preview &   →   npm run a11y
 */
import AxeBuilder from '@axe-core/playwright'
import { BASE_URL, launch, newPage } from './browser.mjs'

const browser = await launch()
let failed = false

async function audit(page, label) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
  const v = results.violations
  console.log(`${v.length ? 'FAIL' : 'OK  '} ${label}${v.length ? '' : `  (${results.passes.length} reglas OK)`}`)
  for (const item of v) {
    failed = true
    console.log(`   - [${item.impact}] ${item.id}: ${item.help} (${item.nodes.length})`)
    for (const n of item.nodes.slice(0, 3)) console.log(`       ${n.target.join(' ')} → ${n.failureSummary?.split('\n')[1] ?? ''}`)
  }
}

for (const [name, viewport] of [['móvil 390', { width: 390, height: 844 }], ['escritorio 1440', { width: 1440, height: 900 }]]) {
  const { page, context } = await newPage(browser, viewport)
  await page.goto(BASE_URL)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(700)
  await audit(page, `${name}: página inicial`)

  await page.getByRole('button', { name: 'Elegir promo Trenzas + semipermanente' }).click()
  await page.waitForTimeout(1200)
  await audit(page, `${name}: paso 1 (promo)`)
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Continuar' }).click() // errores visibles
  await audit(page, `${name}: paso 2 con errores`)
  await page.getByRole('button', { name: /^miércoles 28 de enero/ }).click()
  await page.locator('#reservar').getByText('14:00', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByRole('button', { name: 'Continuar' }).click() // errores de datos
  await audit(page, `${name}: paso 3 con errores`)
  await page.getByLabel('Nombre y apellido').fill('Camila Pérez')
  await page.locator('#reservar').getByText('Efectivo', { exact: true }).click()
  await page.getByRole('button', { name: 'Continuar' }).click()
  await audit(page, `${name}: paso 4 (revisión)`)
  await context.close()
}

await browser.close()
process.exit(failed ? 1 : 0)
