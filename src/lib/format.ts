/** Formatea un monto en pesos argentinos: 12000 → "$12.000". */
export function formatARS(amount: number): string {
  const rounded = Math.round(amount)
  const sign = rounded < 0 ? '-' : ''
  const digits = Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return `${sign}$${digits}`
}

/** "5000" → "5.000" (sin símbolo). */
export function formatNumberAR(value: number): string {
  return formatARS(value).replace('$', '')
}

/** Formatea la cantidad de puntos: 1 → "1 punto", 2 → "2 puntos". */
export function formatPoints(points: number): string {
  return `${points} ${points === 1 ? 'punto' : 'puntos'}`
}

/** Normaliza espacios y elimina caracteres de control (conserva saltos de línea). */
export function cleanText(value: string): string {
  let out = ''
  for (const ch of value) {
    const code = ch.codePointAt(0) ?? 0
    const isControl = (code < 32 && code !== 9 && code !== 10 && code !== 13) || code === 127
    if (!isControl) out += ch
  }
  return out
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
