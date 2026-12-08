import { business } from '../../config/business'
import { resolveAsset } from '../../lib/assets'

/**
 * Logo definitivo de Mood Beauty (archivos en public/: logo.webp y logo-mark.webp).
 * - `full`: logo completo con el lema "Uñas y trenzas" (cuadrado).
 * - `mark`: recorte horizontal solo con la marca, para la cabecera.
 * Se dimensiona con `className` (alto/ancho); la imagen conserva su proporción.
 */
export function Logo({ className = '', variant = 'full' }: { className?: string; variant?: 'full' | 'mark' }) {
  const mark = variant === 'mark'
  return (
    <img
      src={resolveAsset(mark ? 'logo-mark.webp' : 'logo.webp')}
      alt={business.name}
      width={mark ? 560 : 900}
      height={mark ? 314 : 895}
      decoding="async"
      className={`block rounded-2xl shadow-soft ${className}`}
    />
  )
}
