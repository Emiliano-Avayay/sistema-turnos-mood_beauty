# Activos y datos pendientes

Nada de lo siguiente está inventado. Donde falta una foto el sitio muestra una ilustración decorativa sin texto (nunca "Foto pendiente") u oculta el elemento.

## Datos de contacto — `src/config/business.ts`

| Dato | Estado |
|---|---|
| WhatsApp | ✅ Configurado: `5493492225519` (nacional 3492225519, `https://wa.me/5493492225519`). |
| Instagram | ✅ Configurado: `@mood._beauty.mv` · https://www.instagram.com/mood._beauty.mv/ (menú móvil, cabecera de escritorio, contacto y pie). |
| URL pública del sitio | ⏳ Pendiente: `.env` → `VITE_SITE_URL` (la imagen Open Graph usa ruta relativa hasta entonces). |

Pendiente de prueba manual: abrir el enlace desde un celular real con WhatsApp instalado (no se envió ningún mensaje durante las pruebas).

## Marca

- [ ] **Logo definitivo** → reemplazar `components/ui/Logo.tsx` (hoy es un logotipo provisorio de tipografía + moño).
- [ ] **Favicon definitivo** → `public/favicon.svg` (hoy: moño provisorio).
- [ ] **Imagen Open Graph definitiva** → `public/og-image.png` (hoy generada con `npm run og`, solo marca, sin fotos).

## Fotografías — `src/config/photos.ts` (archivos en `public/photos/`, originales en `fotos-originales/`)

✅ Incorporadas 4 fotos reales de uñas y 2 de trenzas (WebP 1000 px): Hero (uñas + trenzas), Servicios > Uñas (2), Servicios > Trenzas (2) y Galería (las 6). Textos `alt` descriptivos, sin atribuir técnicas.

- [ ] **Más fotos de trenzas** (hoy hay 2): agregarlas en `galleryItems` (categoría `trenzas`) y, si se quiere, en `braidsShowcase`. Las tarjetas de servicio de trenzas usan iconografía.
- [ ] **Foto de Magalí** para "Sobre mí" (`aboutPhoto`, se recorta en círculo). Hoy: ilustración decorativa.
- [ ] Más fotos de uñas si se quiere ampliar la galería (preferentemente 4:5, ~1200 px).
- [ ] Confirmar con Magalí qué técnica es cada foto (semi / kapping / soft) para poder asociarlas a cada servicio (`servicePhotos`).
- [ ] Confirmar que las clientas de las fotos aceptan su publicación.

No se incluyeron reseñas ni trabajos de clientas inventados.

## Cambios pedidos (diciembre) — pendientes de definir

- [ ] **Horarios habituales**: se pidió cambiarlos pero faltan los nuevos valores (hoy 09, 11, 14, 16, 18 hs → `bookingRules.timeSlots`). La opción **"Otro horario"** ya está: la clienta escribe qué horario le viene bien y se envía en el mensaje.
- [ ] **Retirado / service de soft gel $12.000**: falta aclarar cómo se cobra. Hoy "Retirado" ($5.000) aclara que es retiro de manicura hecha en otro lugar. La condición (soft gel a $12.000 si se hace antes de los 21 días, con hasta 3 uñas pegadas por desprendimiento y cambio de diseño) no está cargada como servicio ni regla de precio hasta confirmarla.
- [ ] Revisar con Magalí las descripciones nuevas de semipermanente, kapping, soft gel y retirado.

## Textos a validar con Magalí — `src/config/business.ts`

- [ ] "Sobre mí" (`about`): se usó el texto de la referencia visual, sin biografía inventada.
- [ ] Promociones: se aplican con **uñas (semi/kapping/soft) + hasta 4 trenzas individuales o "dos trenzas"**. No se aplican con "trenzas con bucles", con "retirado" ni con más de 4 trenzas. Confirmar si debe ser distinto.
- [ ] Trenzas: los tipos (comunes, simples, cocidas, boxeadoras, laterales, frontales) se eligen como **preferencia** sin cambiar el precio; el precio final lo confirma Magalí.
- [ ] Mood Points: sección informativa; no explica cómo se registran los puntos (no estaba definido).
- [ ] Zona horaria: se asumió Argentina (UTC-3) en `bookingRules.utcOffsetMinutes`.
