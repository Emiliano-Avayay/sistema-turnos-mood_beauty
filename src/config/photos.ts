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
    alt: 'Service de soft gel: uñas cortas en tonos lavanda y rosa claro, con las manos entre plantas de jardín',
    position: '50% 62%',
  },
  rosaBrillos: {
    src: 'photos/unas-rosa-brillos.webp',
    alt: 'Uñas cortas rosas con brillos plateados, sobre un fondo holográfico',
    position: '50% 35%',
  },
  mariposa: {
    src: 'photos/unas-mariposa-celeste.webp',
    alt: 'Uñas almendradas con french celeste y una mariposa celeste y blanca dibujada, con puntitos y un strass',
    position: '40% 50%',
  },
  amarillo: {
    src: 'photos/unas-amarillo-flores.webp',
    alt: 'Kapping en gel: uñas cortas con puntas amarillo suave y flores rosas con puntitos blancos',
    position: '50% 42%',
  },
} satisfies Record<string, PhotoSlot>

const braids = {
  dosTrenzas: {
    src: 'photos/trenzas-dos-trenzas-mono-celeste.webp',
    alt: 'Cabello oscuro peinado con dos trenzas pegadas a la cabeza, atadas con un moño de cinta celeste',
    position: '50% 38%',
  },
  dosTrenzasRodete: {
    src: 'photos/trenzas-dos-trenzas-rodete.webp',
    alt: 'Cabello oscuro con dos trenzas que bordean la cabeza y se unen en un rodete bajo, visto desde arriba',
    position: '50% 45%',
  },
  rodete: {
    src: 'photos/trenzas-rodete-trenzado.webp',
    alt: 'Cabello castaño recogido en un rodete con trenzas que bordean la cabeza, visto de atrás',
    position: '50% 52%',
  },
} satisfies Record<string, PhotoSlot>

/** Hero: una polaroid de uñas y una de trenzas. */
export const heroPhotos: { primary: PhotoSlot; secondary: PhotoSlot } = {
  primary: nails.cereza,
  secondary: braids.dosTrenzasRodete,
}

/** Sin foto: se muestra una ilustración decorativa. */
export const aboutPhoto: PhotoSlot = {
  src: 'photos/magali-paleta-colores.webp',
  alt: 'Magalí, de Mood Beauty, con guantes negros mostrando una paleta de colores de uñas',
  position: '50% 28%',
}

/**
 * Miniatura de cada servicio. Los que no tienen foto muestran una ilustración decorativa.
 */
export const servicePhotos: Record<string, PhotoSlot> = {
  semi: nails.rosaBrillos,
  kapping: nails.amarillo,
  soft: nails.mariposa,
  service: nails.lavanda,
  removal: { alt: 'Retirado de uñas' },
  individual: { alt: 'Trenzas individuales' },
  pair: braids.dosTrenzasRodete,
  loops: { alt: 'Trenzas con bucles' },
}

/** Fotos sueltas para Servicios > Uñas (se muestra con 2 o más; hoy las fotos van en cada servicio). */
export const nailsShowcase: PhotoSlot[] = []

/** Fotos sueltas para Servicios > Trenzas (se muestra con 2 o más). Hoy vacío: esas fotos van solo en la galería. */
export const braidsShowcase: PhotoSlot[] = []

export const galleryItems: GalleryItem[] = [
  { id: 'u1', category: 'unas', ...nails.cereza },
  { id: 'u2', category: 'unas', ...nails.cromadas },
  { id: 'u3', category: 'unas', ...nails.lavanda },
  { id: 't1', category: 'trenzas', ...braids.dosTrenzas },
  { id: 't2', category: 'trenzas', ...braids.rodete },
  { id: 'u4', category: 'unas', ...nails.amarillo },
  { id: 'u5', category: 'unas', ...nails.rosaBrillos },
  { id: 'u6', category: 'unas', ...nails.mariposa },
  { id: 't3', category: 'trenzas', ...braids.dosTrenzasRodete },
]
