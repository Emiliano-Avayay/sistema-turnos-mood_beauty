/**
 * Elementos decorativos de la identidad Mood Beauty: moños, cerezas, destellos,
 * corazones y líneas dibujadas a mano. Son SVG propios (sin imágenes externas),
 * heredan color con `currentColor` y están ocultos para lectores de pantalla.
 */
import { useId, type SVGProps } from 'react'

type SvgProps = SVGProps<SVGSVGElement>

const hidden = { 'aria-hidden': true, focusable: false } as const

/** Moño de satén. Color = currentColor. */
export function Bow(props: SvgProps) {
  return (
    <svg viewBox="0 0 120 84" fill="none" {...hidden} {...props}>
      {/* lazos */}
      <path
        d="M58 40C46 18 20 4 8 14C-2 24 6 52 30 54C42 55 52 48 58 42Z"
        fill="currentColor"
      />
      <path
        d="M62 40C74 18 100 4 112 14C122 24 114 52 90 54C78 55 68 48 62 42Z"
        fill="currentColor"
      />
      {/* pliegues interiores */}
      <path d="M58 40C48 31 33 25 18 27C14 37 22 48 34 50C44 50 52 46 58 42Z" fill="#000" fillOpacity=".2" />
      <path d="M62 40C72 31 87 25 102 27C106 37 98 48 86 50C76 50 68 46 62 42Z" fill="#000" fillOpacity=".2" />
      {/* brillo de satén */}
      <path d="M14 16C26 12 42 22 54 38" stroke="#fff" strokeOpacity=".38" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M106 16C94 12 78 22 66 38" stroke="#fff" strokeOpacity=".38" strokeWidth="1.6" strokeLinecap="round" />
      {/* colas */}
      <path d="M54 50C48 62 40 72 30 80L44 78L50 82C54 72 58 62 58 52Z" fill="currentColor" />
      <path d="M66 50C72 62 80 72 90 80L76 78L70 82C66 72 62 62 62 52Z" fill="currentColor" />
      <path d="M54 50C48 62 40 72 30 80L44 78L50 82C54 72 58 62 58 52Z" fill="#000" fillOpacity=".12" />
      {/* nudo */}
      <path d="M52 31Q60 27 68 31L70 51Q60 56 50 51Z" fill="currentColor" />
      <path d="M52 31Q60 27 68 31L69 38Q60 34 51 38Z" fill="#fff" fillOpacity=".22" />
    </svg>
  )
}

/** Cerezas con hoja. */
export function Cherries(props: SvgProps) {
  const id = useId()
  return (
    <svg viewBox="0 0 92 100" fill="none" {...hidden} {...props}>
      <defs>
        <radialGradient id={`${id}-c`} cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#d6243f" />
          <stop offset="0.6" stopColor="#a1122e" />
          <stop offset="1" stopColor="#6e0a20" />
        </radialGradient>
      </defs>
      <path d="M27 66C29 45 40 22 58 8" stroke="#6f8a5b" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M64 72C64 50 61 26 58 8" stroke="#6f8a5b" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M58 8C66-3 83-1 89 10C77 17 64 15 58 8Z" fill="#6f8a5b" />
      <path d="M60 9C68 6 77 7 84 10" stroke="#fff" strokeOpacity=".4" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="28" cy="74" r="20" fill={`url(#${id}-c)`} />
      <circle cx="65" cy="79" r="20" fill={`url(#${id}-c)`} />
      <ellipse cx="21" cy="66" rx="5.5" ry="3.4" transform="rotate(-35 21 66)" fill="#fff" fillOpacity=".55" />
      <ellipse cx="58" cy="71" rx="5.5" ry="3.4" transform="rotate(-35 58 71)" fill="#fff" fillOpacity=".55" />
    </svg>
  )
}

/** Destello de cuatro puntas. */
export function Sparkle(props: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" {...hidden} {...props}>
      <path d="M12 0C12.9 7 17 11.1 24 12C17 12.9 12.9 17 12 24C11.1 17 7 12.9 0 12C7 11.1 11.1 7 12 0Z" />
    </svg>
  )
}

/** Corazón de contorno dibujado a mano. */
export function Heart({ filled = false, ...props }: SvgProps & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 24 22" fill={filled ? 'currentColor' : 'none'} {...hidden} {...props}>
      <path
        d="M12 20.4C5 15 1.3 10.6 2.2 6.4C3 2.6 8.2 1.4 11 5.2C11.5 5.9 11.8 6.4 12 6.9C12.4 5.5 13.6 4 15.4 3.2C19 1.8 22.4 4.4 21.8 8.4C21.2 12.2 17.4 16.2 12 20.4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/** Línea ondulada decorativa (se estira al ancho disponible). */
export function Squiggle({ waves = 14, ...props }: SvgProps & { waves?: number }) {
  const w = 20
  let d = 'M0 6'
  for (let i = 0; i < waves; i++) {
    const x = i * w
    d += ` C ${x + 5} 0, ${x + 15} 12, ${x + 20} 6`
  }
  return (
    <svg
      viewBox={`0 0 ${waves * w} 12`}
      preserveAspectRatio="none"
      fill="none"
      {...hidden}
      {...props}
    >
      <path d={d} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

/** Línea punteada con moño central, para separar secciones. */
export function BowDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3 text-wine-500/70 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 border-t-2 border-dotted border-current" />
      <Bow className="h-6 w-9 text-blush-400" />
      <span className="h-px flex-1 border-t-2 border-dotted border-current" />
    </div>
  )
}

/** Onda de transición entre secciones (rellena con currentColor). */
export function Wave({ flip = false, ...props }: SvgProps & { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 1440 48"
      preserveAspectRatio="none"
      fill="currentColor"
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
      {...hidden}
      {...props}
    >
      <path d="M0 24C120 2 240 46 360 24C480 2 600 2 720 24C840 46 960 46 1080 24C1200 2 1320 2 1440 24V48H0Z" />
    </svg>
  )
}

/** Moño de cinta larga que cruza una esquina (decoración de fondo). */
export function Ribbon(props: SvgProps) {
  return (
    <svg viewBox="0 0 120 360" fill="none" {...hidden} {...props}>
      <path d="M92 0C70 90 78 150 52 230C36 280 20 330 6 360L40 360C56 320 78 270 96 214C116 150 108 80 120 0Z" fill="currentColor" />
      <path d="M92 0C70 90 78 150 52 230" stroke="#fff" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

/** Ícono de esmalte (línea). */
export function NailPolishIcon(props: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...hidden}
      {...props}
    >
      <rect x="9" y="1.8" width="6" height="6.4" rx="1.4" />
      <path d="M10.4 8.2v2.2M13.6 8.2v2.2" />
      <path d="M6.8 14.2a3.8 3.8 0 0 1 3.8-3.8h2.8a3.8 3.8 0 0 1 3.8 3.8v4.2a3.4 3.4 0 0 1-3.4 3.4h-3.6a3.4 3.4 0 0 1-3.4-3.4Z" />
      <path d="M9.4 14.2v3.2" opacity=".6" />
    </svg>
  )
}

/** Ícono de trenza (línea). */
export function BraidIcon(props: SvgProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...hidden}
      {...props}
    >
      <path d="M8.5 2c0 2.6 7 2.6 7 5.2s-7 2.6-7 5.2 7 2.6 7 5.2" />
      <path d="M15.5 2c0 2.6-7 2.6-7 5.2s7 2.6 7 5.2-7 2.6-7 5.2" />
      <path d="M10.4 20.4 12 22.2l1.6-1.8" />
    </svg>
  )
}

const strokeProps = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const

/** Ícono de WhatsApp (globo de chat con auricular), de línea. */
export function WhatsAppIcon(props: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" {...strokeProps} {...hidden} {...props}>
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9.2 9.2c.2 2.4 2.9 5.2 5.6 5.6l1.3-1.3-2-1.1-.9.8c-1-.4-1.9-1.3-2.3-2.3l.8-.9-1.1-2-1.4 1.2Z" />
    </svg>
  )
}

/** Ícono de Instagram, de línea. */
export function InstagramIcon(props: SvgProps) {
  return (
    <svg viewBox="0 0 24 24" {...strokeProps} {...hidden} {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </svg>
  )
}
