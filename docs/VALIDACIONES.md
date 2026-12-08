# Resultados de validación

Ejecutado sobre el build de producción (`npm run build` + `npm run preview`). Reloj fijo en las pruebas de navegador: lunes 26/01/2026 12:00 (Argentina) para resultados reproducibles. **No se envió ningún mensaje real**: las navegaciones a `wa.me` se abortan y solo se inspecciona el enlace generado.

| Validación | Comando | Resultado |
|---|---|---|
| Type checking (TypeScript) | `npm run typecheck` | ✅ sin errores |
| Lint (oxlint, `--deny-warnings`) | `npm run lint` | ✅ 0 advertencias |
| Pruebas unitarias | `npm test` | ✅ **77 / 77** |
| Build de producción | `npm run build` | ✅ JS 312 kB (94.6 kB gzip) · CSS 53 kB (10.7 kB gzip) · `dist/` 912 kB con fuentes e imágenes |
| Punta a punta (Playwright) | `npm run e2e` | ✅ 32 verificaciones, 0 errores de consola |
| Accesibilidad (axe-core, WCAG 2.1 A/AA) | `npm run a11y` | ✅ 0 violaciones en 10 estados (móvil 390 y escritorio 1440: inicio, pasos 1–4 con errores) |
| Responsive + desbordes | `npm run shots` | ✅ sin desborde horizontal en 320, 375, 390, 430, 768, 1366×768 y 1440 |

## Pruebas unitarias (77)

| Archivo | Tests | Cubre |
|---|---|---|
| `pricing.test.ts` | 25 | Precios de uñas, adicional, trenzas (individual desde $2.000 c/u, dos a $3.000 c/u, bucles $8.000), estimado vs fijo, **promos $15.000 / $17.000 / $20.000**, hasta 4 trenzas, que **no se sumen** los precios individuales, sugerencia de promo solo si ahorra, foto de referencia |
| `dates.test.ts` | 13 | Parseo estricto, zona horaria del negocio, sin fechas pasadas, sin domingos, **5 h mínimas**, **45 días máximo**, horarios habituales, grilla mensual |
| `validation.test.ts` | 18 | Nombre y apellido, servicios por categoría, campos obligatorios, fecha/horario, pago, observaciones, políticas, validación por paso |
| `whatsapp.test.ts` | 11 | Codificación `wa.me`, número sanitizado, contenido del mensaje, estimado, promo, adicionales, observaciones, recordatorio de foto, **nunca "turno confirmado"**, montos = desglose |
| `state.test.ts` | 10 | Reducer del configurador: adicionales, promo, límites, categoría extra, cambio de fecha |

## Punta a punta (Playwright)

Flujos en móvil 320, móvil 390 y escritorio 1440 + flujo de combinación personalizada + interfaz:

- Promo semi + 4 trenzas = **$15.000** (no $20.000); con 3 trenzas cocidas y dijes = **$16.000**.
- No deja avanzar sin fecha / nombre y apellido / pago / políticas; los errores aparecen junto al campo.
- Fechas pasadas y domingos deshabilitados; hoy a las 12:00 solo queda 18:00 (5 h de anticipación).
- El **mensaje de WhatsApp** incluye saludo, nombre, promo, tipo y cantidad de trenzas, adicional, total, fecha, horario, pago, observaciones (con emoji y `&` codificados correctamente) y recordatorio de foto, y su total **coincide con el resumen** en pantalla.
- Soft gel + 4 trenzas sin promo = $25.000 → se sugiere la promo → $20.000 → con 5 trenzas la promo deja de aplicar → $27.000.
- Menú móvil (abre, cierra con Escape y al navegar), filtros y ampliación de la galería (flechas y Escape), accesos directos del hero.
- Etiqueta del CTA final: "Solicitar turno por WhatsApp". Tras el clic: "Se abrió WhatsApp con tu solicitud… queda sujeto a su confirmación".

## Capturas reales — `docs/screenshots/`

- `<ancho>-hero.png` (primera pantalla) y `<ancho>-pagina.png` (página completa) para 320, 375, 390, 430, 768, 1366x768 y 1440.
- `flujo-mobile-320|390-*.png` y `flujo-desktop-1440-*.png`: los 4 pasos del configurador.
- `menu-movil-390.png`, `galeria-ampliada-390.png`.
- `mensaje-whatsapp-*.txt`: el texto exacto generado en cada flujo.

## Límites de esta validación

- Probado en Chromium (Playwright). No se probó en Safari/iOS ni Firefox reales.
- No se abrió WhatsApp: el comportamiento del enlace `wa.me` en dispositivos se verificó por construcción (URL y codificación), no enviando mensajes. Conviene una prueba manual con el número definitivo.
- Contraste y accesibilidad se validaron con axe-core más la tabla de contraste del design system; no hubo prueba con lectores de pantalla reales.
- Las fotos son placeholders: el aspecto final del hero y la galería dependerá de las fotos reales.
