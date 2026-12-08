/**
 * Capturas reales (Playwright) en las resoluciones objetivo + revisión de desbordes.
 * Uso:  npm run build && npm run preview &   →   npm run shots
 * Salida: docs/screenshots/<ancho>-pagina.png y <ancho>-hero.png
 */
import fs from 'node:fs'
import { BASE_URL, launch, newPage, overflowReport } from './browser.mjs'

const OUT = 'docs/screenshots'
const VIEWPORTS = [
  { name: '320', width: 320, height: 640 },
  { name: '375', width: 375, height: 812 },
  { name: '390', width: 390, height: 844 },
  { name: '430', width: 430, height: 932 },
  { name: '768', width: 768, height: 1024 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1440', width: 1440, height: 900 },
]

fs.mkdirSync(OUT, { recursive: true })
const browser = await launch()
let failed = false

for (const vp of VIEWPORTS) {
  const { page, context, problems } = await newPage(browser, { width: vp.width, height: vp.height })
  await page.goto(BASE_URL)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(900)
  await page.screenshot({ path: `${OUT}/${vp.name}-hero.png` })

  // Recorre la página para que carguen las imágenes diferidas y luego captura todo.
  const height = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < height; y += vp.height) await page.evaluate((top) => window.scrollTo(0, top), y)
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.waitForTimeout(300)
  await page.screenshot({ path: `${OUT}/${vp.name}-pagina.png`, fullPage: true })

  const report = await overflowReport(page)
  const ok = report.scrollWidth <= report.innerWidth && report.offenders.length === 0 && problems.length === 0
  if (!ok) failed = true
  console.log(
    `${ok ? 'OK  ' : 'FAIL'} ${vp.name.padEnd(9)} scrollWidth=${report.scrollWidth} innerWidth=${report.innerWidth}` +
      (report.offenders.length ? `\n     desbordes: ${report.offenders.join(' | ')}` : '') +
      (problems.length ? `\n     consola: ${problems.join(' | ')}` : ''),
  )
  await context.close()
}

await browser.close()
process.exit(failed ? 1 : 0)
