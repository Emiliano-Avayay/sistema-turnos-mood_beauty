/**
 * Genera public/og-image.png (1200×630) con el logotipo provisorio: solo marca, sin fotos.
 * Cuando exista el logo definitivo, reemplazar este archivo por la imagen final.
 * Uso: npm run og
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { launch } from './browser.mjs'

const font = (pkg, file) => pathToFileURL(path.resolve('node_modules', pkg, 'files', file)).href
const html = `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:'Mea Culpa';src:url('${font('@fontsource/mea-culpa', 'mea-culpa-latin-400-normal.woff2')}')}
@font-face{font-family:'Cormorant';font-style:italic;font-weight:500;src:url('${font('@fontsource/cormorant-garamond', 'cormorant-garamond-latin-500-italic.woff2')}')}
*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#fdf0f3;display:grid;place-items:center;position:relative;overflow:hidden;font-family:system-ui,sans-serif}
.blob{position:absolute;width:980px;height:560px;border-radius:48% 52% 46% 54%/52% 46% 54% 48%;background:#fbe0e8}
.wrap{position:relative;text-align:center;color:#7b1a3c}
.mood{font-family:'Mea Culpa';font-size:260px;line-height:.9}
.beauty{font-weight:800;letter-spacing:.55em;font-size:40px;margin:-6px 0 0 .55em}
.slogan{font-family:'Cormorant';font-style:italic;font-weight:500;font-size:46px;margin-top:26px;color:#5a1431}
svg.bow{position:absolute;left:62%;top:-28px;width:120px;transform:rotate(-6deg)}
svg.cherry{position:absolute;right:70px;bottom:44px;width:120px}
</style></head><body><div class="blob"></div>
<svg class="cherry" viewBox="0 0 92 100" fill="none"><defs><radialGradient id="c" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#d6243f"/><stop offset=".6" stop-color="#a1122e"/><stop offset="1" stop-color="#6e0a20"/></radialGradient></defs><path d="M27 66C29 45 40 22 58 8" stroke="#6f8a5b" stroke-width="2.6" stroke-linecap="round"/><path d="M64 72C64 50 61 26 58 8" stroke="#6f8a5b" stroke-width="2.6" stroke-linecap="round"/><path d="M58 8C66-3 83-1 89 10C77 17 64 15 58 8Z" fill="#6f8a5b"/><circle cx="28" cy="74" r="20" fill="url(#c)"/><circle cx="65" cy="79" r="20" fill="url(#c)"/><ellipse cx="21" cy="66" rx="5.5" ry="3.4" transform="rotate(-35 21 66)" fill="#fff" fill-opacity=".55"/><ellipse cx="58" cy="71" rx="5.5" ry="3.4" transform="rotate(-35 58 71)" fill="#fff" fill-opacity=".55"/></svg>
<div class="wrap"><svg class="bow" viewBox="0 0 120 84" fill="#b8436a"><path d="M58 40C46 18 20 4 8 14C-2 24 6 52 30 54C42 55 52 48 58 42Z"/><path d="M62 40C74 18 100 4 112 14C122 24 114 52 90 54C78 55 68 48 62 42Z"/><path d="M54 50C48 62 40 72 30 80L44 78L50 82C54 72 58 62 58 52Z"/><path d="M66 50C72 62 80 72 90 80L76 78L70 82C66 72 62 62 62 52Z"/><path d="M52 31Q60 27 68 31L70 51Q60 56 50 51Z"/></svg>
<div class="mood">Mood</div><div class="beauty">BEAUTY</div><div class="slogan">Un toque de belleza, un mood distinto ♡</div></div></body></html>`

const browser = await launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mood-og-')), 'og.html')
fs.writeFileSync(tmp, html)
await page.goto(pathToFileURL(tmp).href)
await page.evaluate(() => document.fonts.ready)
await page.waitForTimeout(300)
await page.screenshot({ path: 'public/og-image.png' })
await browser.close()
console.log('public/og-image.png generado')
