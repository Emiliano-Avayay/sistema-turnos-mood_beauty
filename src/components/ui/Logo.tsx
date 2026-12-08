import { business } from '../../config/business'
import { Bow, Sparkle } from '../decor'

/**
 * Logotipo provisorio de Mood Beauty construido con tipografía + moño.
 * Se dimensiona con `font-size` (todo el interior usa `em`). Cuando exista el logo
 * definitivo, reemplazar este componente por la imagen/SVG final (ver PENDIENTES.md).
 */
export function Logo({ className = '', bow = true }: { className?: string; bow?: boolean }) {
  return (
    <span
      className={`relative inline-flex flex-col items-center leading-none text-wine-700 ${className}`}
      aria-label={business.name}
      role="img"
    >
      {bow ? (
        <Bow className="absolute left-[63%] top-[-0.1em] h-[0.36em] w-[0.52em] -translate-x-1/2 -rotate-6 text-wine-400" />
      ) : null}
      <span aria-hidden="true" className="font-logo block leading-[0.95] tracking-tight">
        Mood
      </span>
      <span
        aria-hidden="true"
        className="-mt-[0.04em] flex items-center gap-[0.9em] pl-[0.55em] font-sans text-[max(0.2em,0.62rem)] font-extrabold tracking-[0.55em]"
      >
        <Sparkle className="h-[0.9em] w-[0.9em] text-wine-400" />
        BEAUTY
        <Sparkle className="h-[0.9em] w-[0.9em] text-wine-400" />
      </span>
    </span>
  )
}
