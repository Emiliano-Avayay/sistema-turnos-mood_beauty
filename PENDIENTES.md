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
- ✅ Favicon: azucena del logo sobre bordó (`public/favicon.ico`, `favicon-48.png`, `favicon-192.png`, `apple-touch-icon.png`), generado desde `logo.webp`.
- [ ] **Imagen Open Graph definitiva** → `public/og-image.png` (hoy generada con `npm run og`, solo marca, sin fotos).

## Fotografías — `src/config/photos.ts` (archivos en `public/photos/`, originales en `fotos-originales/`)

✅ Incorporadas 6 fotos reales de uñas y 3 de trenzas (WebP 1000 px): Hero (uñas + trenzas), tarjetas de Semipermanente, Kapping, Soft gel, Service y «Dos trenzas en toda la cabeza», Servicios > Trenzas y Galería (las 9). Foto de Magalí en «Sobre mí». Textos `alt` descriptivos, sin atribuir técnicas.

- [ ] **Más fotos de trenzas** (hoy hay 2): agregarlas en `galleryItems` (categoría `trenzas`) y, si se quiere, en `braidsShowcase`. Las tarjetas de servicio de trenzas usan iconografía.
- [ ] Más fotos de uñas si se quiere ampliar la galería (preferentemente 4:5, ~1200 px).
- [ ] Foto para Retirado y para las otras tarjetas de trenzas (hoy llevan ilustración); el resto de las tarjetas ya tiene foto (`servicePhotos`).
- [ ] Confirmar que Magalí está de acuerdo con la selfie de «Sobre mí» y qué foto va en cada servicio (las asignaciones de Semipermanente y Soft gel las eligió la dueña).
- [ ] Confirmar que las clientas de las fotos aceptan su publicación.

No se incluyeron reseñas ni trabajos de clientas inventados.

## Cambios de diciembre (ya aplicados)

- ✅ Horarios: lunes a viernes 8, 10, 15 y 18 hs; sábados 8, 10 y 15 hs (`bookingRules.slots`). Más la opción "Otro horario", que se envía en el mensaje.
- ✅ Soft gel $16.000 · Retirado $5.000 (retiro de manicura de otra persona/lugar) · **Service de soft gel $12.000** (soft gel hecho con Magalí hace menos de 21 días, hasta 3 uñas despegadas y cambio de diseño, reutilizando los tips; pasados 21 días se cobra como soft gel).
- ✅ Referidos 20 %, Mood Points destacado (cinta bajo el inicio + etiqueta flotante en la esquina).
- ✅ Confirmado: soft gel $16.000; el Service de soft gel suma 1 Mood Point.
- [ ] Confirmar con Magalí: el Service no suma dijes/perlas; el sitio no verifica los 21 días (el mensaje avisa que ella lo verifica).
- [ ] Revisar con Magalí las descripciones de semipermanente, kapping y soft gel (las redacté yo).

## Textos a validar con Magalí — `src/config/business.ts`

- [ ] "Sobre mí" (`about`): se usó el texto de la referencia visual, sin biografía inventada.
- [ ] Promociones: se aplican con **uñas (semi/kapping/soft) + hasta 4 trenzas individuales o "dos trenzas"**. No se aplican con "trenzas con bucles", con "retirado" ni con más de 4 trenzas. Confirmar si debe ser distinto.
- [ ] Trenzas: los tipos (comunes, simples, cocidas, boxeadoras, laterales, frontales) se eligen como **preferencia** sin cambiar el precio; el precio final lo confirma Magalí.
- [ ] Mood Points: sección informativa; no explica cómo se registran los puntos (no estaba definido).
- [ ] Zona horaria: se asumió Argentina (UTC-3) en `bookingRules.utcOffsetMinutes`.
