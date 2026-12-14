/** Tipos del dominio comercial de Mood Beauty. */

export type NailServiceId = 'semi' | 'kapping' | 'soft' | 'service' | 'removal'
export type BraidModeId = 'individual' | 'pair' | 'loops'
export type BraidStyleId =
  | 'comunes'
  | 'simples'
  | 'cocidas'
  | 'boxeadoras'
  | 'laterales'
  | 'frontales'
export type PromoId = 'braids-semi' | 'braids-kapping' | 'braids-soft'
export type PaymentMethodId = 'efectivo' | 'transferencia'

export interface NailService {
  id: NailServiceId
  name: string
  description: string
  price: number
  /** Puntos Mood Points que suma (solo informativo). */
  points: number
  /** Si admite el adicional de dijes/perlas/strass. */
  acceptsCharms: boolean
  /** Condiciones cortas que se muestran como etiquetas en la tarjeta (opcional). */
  conditions?: string[]
}

export interface NailAddon {
  name: string
  /** Texto corto de la unidad de cobro. */
  unitLabel: string
  price: number
}

export interface BraidOption {
  id: BraidModeId
  name: string
  description: string
  /** `perUnit`: precio × cantidad. `flat`: precio total fijo. */
  billing: 'perUnit' | 'flat'
  price: number
  /** Precio "desde" (el valor final depende de tamaño y cantidad). */
  priceFrom: boolean
  /** Cantidad elegible. `fixed` = cantidad no editable. */
  quantity: { min: number; max: number; fixed?: number } | null
}

export interface BraidStyle {
  id: BraidStyleId
  name: string
}

export interface Promo {
  id: PromoId
  name: string
  nailServiceId: Exclude<NailServiceId, 'removal' | 'service'>
  price: number
  maxBraids: number
}

export interface PaymentMethod {
  id: PaymentMethodId
  name: string
}

export interface PointsRule {
  label: string
  points: number
}

export interface PhotoSlot {
  /** Ruta relativa a /public (ej. "photos/unas-01.webp"). Vacío = ilustración decorativa. */
  src?: string
  alt: string
  /** `object-position` CSS para el recorte (ej. "50% 70%"). Por defecto, centrado. */
  position?: string
}

export interface GalleryItem extends PhotoSlot {
  id: string
  category: 'unas' | 'trenzas'
}

export interface PolicyItem {
  id: string
  title: string
  text: string
}
