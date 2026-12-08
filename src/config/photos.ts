/**
 * Fotografías del sitio.
 *
 * Todas las fotos reales viven en  public/photos/  (WebP optimizado, 1000 px de ancho).
 * Los originales están en  fotos-originales/  (no se publican).
 *
 * Cuando un espacio no tiene `src`, se muestra una ilustración decorativa sin texto
 * (no se muestran carteles tipo "foto pendiente" al público).
 *
 * Para sumar fotos de trenzas más adelante:
 *   1. Copiá el archivo (.webp) a  public/photos/
 *   2. Completá `src` (ej. 'photos/trenzas-01.webp') y un `alt` descriptivo.
 *   3. Agregá filas a `galleryItems` con category: 'trenzas' (el filtro aparece solo).
 *
 * Solo van fotos reales de Mood Beauty: nunca fotos ajenas.
 */
import type { GalleryItem, PhotoSlot } from './types'

const nails = {
  cereza: {
    src: 'photos/unas-cereza-mono.webp',
    alt: 'Uñas almendradas con puntas blancas y bordó, con una cereza, un moño y puntos dibujados',
    position: '50% 55%',
  },
  cromadas: {
    src: 'photos/unas-cromadas-estrella.webp',
    alt: 'Uñas almendradas con puntas cromadas plateadas y estrellas rosas',
    position: '50% 55%',
  },
  lavanda: {
    src: 'photos/unas-lavanda-jardin.webp',
    alt: 'Uñas cortas en tonos lavanda y rosa claro, con las manos entre plantas de jardín',
    position: '50% 62%',
  },
  amarillo: {
    src: 'photos/unas-amarillo-flores.webp',
    alt: 'Uñas cortas con puntas amarillo suave y flores rosas con puntitos blancos',
    position: '50% 42%',
  },
} satisfies Record<string, PhotoSlot>

/** Hero: dos polaroids. Hoy ambas son de uñas (aún no hay fotos reales de trenzas). */
export const heroPhotos: { primary: PhotoSlot; secondary: PhotoSlot } = {
  primary: nails.cereza,
  secondary: nails.cromadas,
}

/** Sin foto: se muestra una ilustración decorativa. */
export const aboutPhoto: PhotoSlot = { alt: 'Magalí, de Mood Beauty' }

/**
 * Miniatura de cada servicio. Se dejan sin foto a propósito: las fotos disponibles no permiten
 * asegurar qué técnica (semipermanente, kapping, soft gel) se usó en cada una.
 */
export const servicePhotos: Record<string, PhotoSlot> = {
  semi: { alt: 'Semipermanente' },
  kapping: { alt: 'Kapping en gel' },
  soft: { alt: 'Soft gel' },
  removal: { alt: 'Retirado de uñas' },
  individual: { alt: 'Trenzas individuales' },
  pair: { alt: 'Dos trenzas en toda la cabeza' },
  loops: { alt: 'Trenzas con bucles' },
}

/** Fotos de la sección Servicios > Uñas (muestra general, sin asociarlas a una técnica). */
export const nailsShowcase: PhotoSlot[] = [nails.lavanda, nails.amarillo]

/** Fotos de trenzas para la sección Servicios (vacío hasta tener fotos reales). */
export const braidsShowcase: PhotoSlot[] = []

export const galleryItems: GalleryItem[] = [
  { id: 'u1', category: 'unas', ...nails.cereza },
  { id: 'u2', category: 'unas', ...nails.cromadas },
  { id: 'u3', category: 'unas', ...nails.lavanda },
  { id: 'u4', category: 'unas', ...nails.amarillo },
]
