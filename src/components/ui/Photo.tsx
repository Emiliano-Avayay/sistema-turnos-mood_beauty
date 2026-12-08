import type { ReactNode } from 'react'
import type { PhotoSlot } from '../../config/types'
import { resolveAsset } from '../../lib/assets'
import { BraidIcon, NailPolishIcon, Sparkle } from '../decor'

export type PhotoKind = 'nails' | 'braids' | 'person'

function PlaceholderIcon({ kind, className }: { kind: PhotoKind; className: string }) {
  if (kind === 'braids') return <BraidIcon className={className} />
  if (kind === 'nails') return <NailPolishIcon className={className} />
  return <Sparkle className={className} />
}

/**
 * Ilustración decorativa que se muestra cuando todavía no hay foto real en `src/config/photos.ts`.
 * No lleva texto y no simula ser un trabajo real: es solo identidad visual.
 */
export function PhotoPlaceholder({ kind, compact = false }: { kind: PhotoKind; compact?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="photo-placeholder relative grid h-full w-full place-items-center overflow-hidden text-wine-500/80"
      data-photo-placeholder
    >
      <Sparkle className={`absolute left-[14%] top-[16%] text-white ${compact ? 'h-3 w-3' : 'h-6 w-6'}`} />
      <Sparkle className={`absolute bottom-[18%] right-[14%] text-wine-400/70 ${compact ? 'h-2.5 w-2.5' : 'h-5 w-5'}`} />
      <span className={`grid place-items-center rounded-full bg-white/70 text-wine-600 ${compact ? 'h-12 w-12' : 'h-24 w-24'}`}>
        <PlaceholderIcon kind={kind} className={compact ? 'h-7 w-7' : 'h-12 w-12'} />
      </span>
    </div>
  )
}

/** Foto real (optimizada: lazy, async) o placeholder. Llena el contenedor padre. */
export function Photo({
  slot,
  kind,
  compact,
  priority = false,
  className = '',
}: {
  slot: PhotoSlot
  kind: PhotoKind
  compact?: boolean
  priority?: boolean
  className?: string
}): ReactNode {
  if (!slot.src) return <PhotoPlaceholder kind={kind} compact={compact} />
  return (
    <img
      src={resolveAsset(slot.src)}
      alt={slot.alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
      style={slot.position ? { objectPosition: slot.position } : undefined}
      className={`h-full w-full object-cover ${className}`}
    />
  )
}
