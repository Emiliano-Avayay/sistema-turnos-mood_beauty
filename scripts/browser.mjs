/**
 * Utilidades compartidas por los scripts de Playwright.
 * - Usa el Chromium de Playwright si está instalado (`npx playwright install chromium`).
 * - Si no, busca uno ya descargado en la caché de Playwright o usa PW_CHROMIUM=/ruta/al/ejecutable.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { chromium } from 'playwright'

export const BASE_URL = process.env.BASE_URL || 'http://localhost:4173/'
/** "Ahora" fijo para resultados reproducibles: lunes 26/01/2026, 12:00 (Argentina). */
export const FIXED_NOW = new Date('2026-01-26T12:00:00-03:00')

function findCachedChromium() {
  const cache = path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')
  const alt = path.join(os.homedir(), '.cache', 'ms-playwright')
  for (const root of [cache, alt]) {
    if (!fs.existsSync(root)) continue
    const dirs = fs.readdirSync(root).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()
    for (const d of dirs) {
      const base = path.join(root, d)
      for (const sub of fs.readdirSync(base)) {
        const exe = path.join(base, sub, 'chrome-headless-shell')
        if (fs.existsSync(exe)) return exe
      }
    }
  }
  return undefined
}

export async function launch() {
  if (process.env.PW_CHROMIUM) return chromium.launch({ executablePath: process.env.PW_CHROMIUM })
  try {
    return await chromium.launch()
  } catch {
    const executablePath = findCachedChromium()
    if (!executablePath) throw new Error('No se encontró Chromium. Ejecutá: npx playwright install chromium')
    return chromium.launch({ executablePath })
  }
}

/** Nueva página con reloj fijo y sin salida real hacia WhatsApp. */
export async function newPage(browser, viewport, { fixedClock = true } = {}) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1, locale: 'es-AR', timezoneId: 'America/Argentina/Buenos_Aires' })
  // Nunca se abre WhatsApp de verdad: se bloquea cualquier navegación a wa.me.
  await context.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (route) => route.abort())
  const page = await context.newPage()
  if (fixedClock) await page.clock.install({ time: FIXED_NOW })
  const problems = []
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') problems.push(`[console.${m.type()}] ${m.text()}`)
  })
  page.on('pageerror', (e) => problems.push(`[pageerror] ${e.message}`))
  return { page, context, problems }
}

export async function overflowReport(page) {
  return page.evaluate(() => {
    const doc = document.documentElement
    const offenders = []
    for (const el of document.querySelectorAll('body *')) {
      if (el instanceof SVGElement && el.tagName !== 'svg') continue
      const r = el.getBoundingClientRect()
      if (r.width === 0) continue
      // Solo se ignoran los adornos (SVG aria-hidden, recortados a propósito); el contenido real nunca debe salirse.
      let clipped = false
      for (let p = el; p; p = p.parentElement) {
        if (p instanceof SVGElement && p.getAttribute('aria-hidden') === 'true') { clipped = true; break }
      }
      if (!clipped && r.right > innerWidth + 1) offenders.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} → ${Math.round(r.right)}px`)
    }
    return { scrollWidth: doc.scrollWidth, innerWidth, offenders: offenders.slice(0, 6) }
  })
}
