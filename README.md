# Mood Beauty — sitio web

Página pública de **Mood Beauty** (uñas y trenzas · Los Arces) con un configurador de solicitud de turno que termina en un mensaje de WhatsApp. Sitio **100 % estático**: React + Vite + TypeScript + Tailwind CSS + Lucide. Sin backend, base de datos, autenticación ni servicios externos.

> El objetivo es convertir visitas en solicitudes por WhatsApp. **No** es un sistema de gestión: no hay agenda real, cuentas, pagos ni almacenamiento de fotos. Magalí confirma disponibilidad a mano.

## Requisitos

- Node.js 20+ y npm.

## Instalación y ejecución

```bash
npm install
npm run dev        # desarrollo → http://localhost:5173
```

```bash
npm run build      # build de producción en dist/
npm run preview    # sirve dist/ en http://localhost:4173
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run typecheck` | Verificación de tipos (TypeScript). |
| `npm run lint` | Lint con oxlint (`--deny-warnings`). |
| `npm test` | Pruebas unitarias (Vitest): precios, promociones, fechas, validaciones, mensaje de WhatsApp y estado del configurador. |
| `npm run check` | Tipos + lint + tests + build. |
| `npm run e2e` | Flujo completo en navegador real (Playwright). **No envía mensajes**: bloquea `wa.me`. |
| `npm run a11y` | Auditoría de accesibilidad automática (axe-core, WCAG 2.1 AA). |
| `npm run shots` | Capturas en 320, 375, 390, 430, 768, 1366×768 y 1440 + chequeo de desbordes. Salida: `docs/screenshots/`. |
| `npm run og` | Regenera `public/og-image.png`. |

`e2e`, `a11y` y `shots` necesitan el sitio en marcha (`npm run build && npm run preview`) y un Chromium de Playwright (`npx playwright install chromium`; si ya tenés uno descargado, se detecta solo o se indica con `PW_CHROMIUM=/ruta`). Para otra URL: `BASE_URL=http://localhost:5173/`.

## Dónde se edita cada cosa

Todo lo comercial está centralizado en **`src/config/`**; no hace falta tocar componentes.

| Archivo | Contenido |
|---|---|
| `src/config/business.ts` | Nombre, slogan, ubicación pública, **WhatsApp**, **Instagram**, servicios, precios, adicionales, promociones, tipos de trenza, Mood Points, políticas, horarios, anticipación mínima/máxima, textos de "Sobre mí". |
| `src/config/photos.ts` | Fotos del hero, "Sobre mí", servicios y galería (con `alt`). Vacío = ilustración decorativa (sin texto). |
| `.env` | `VITE_SITE_URL` (URL pública, para Open Graph). |

Datos pendientes de la dueña (logo definitivo, fotos): ver **[PENDIENTES.md](PENDIENTES.md)**.

### Cambiar un precio o una promoción
Editar el valor en `src/config/business.ts`. La interfaz, el resumen y el mensaje de WhatsApp leen del mismo lugar. Luego `npm test` para confirmar (los tests de precios fijan los valores actuales y habrá que actualizarlos).

### Agregar fotos reales
1. Copiar los archivos a `public/photos/` (mejor `.webp`; los originales van en `fotos-originales/`).
2. En `src/config/photos.ts`, completar `src: 'photos/archivo.webp'` y un `alt` descriptivo.

## Estructura

```
src/
  config/        business.ts · photos.ts · nav.ts · types.ts   ← configuración comercial
  lib/           pricing · dates · validation · whatsapp · format   ← lógica pura, con tests
  booking/       configurador: estado (reducer), pasos, calendario, resumen
  sections/      Hero · About · Services · Gallery · MoodPoints · Contact
  components/    ui/ (Button, Logo, Photo…) · layout/ · decor/ (moños, cerezas…)
  index.css      design system (tokens Tailwind v4)
scripts/         Playwright: e2e · screenshots · a11y · og-image
docs/            DESIGN_SYSTEM.md · DECISIONES.md · VALIDACIONES.md · screenshots/
```

## Cómo funciona el configurador (resumen)

1. **Servicio**: uñas, trenzas o promo → servicio específico → cantidad de trenzas → adicionales → opción de sumar la otra categoría. Si la combinación admite una promo que conviene, se **sugiere** (no se aplica sola).
2. **Fecha y horario**: calendario lunes–sábado, sin fechas pasadas, mínimo 5 h y máximo 45 días de anticipación; horarios 09, 11, 14, 16 y 18. Son **preferencias**, no disponibilidad en tiempo real.
3. **Tus datos**: nombre y apellido, efectivo/transferencia, observaciones.
4. **Revisión**: resumen, políticas (aceptación obligatoria) y **"Solicitar turno por WhatsApp"**, que abre un enlace `wa.me` con el mensaje ya armado. Nunca se afirma que el turno esté confirmado.

Las fotos de referencia se envían **después, dentro de WhatsApp**; la web no las adjunta ni las almacena.

## Despliegue estático

`npm run build` genera **`dist/`**, con rutas relativas (`base: './'`), por lo que funciona en la raíz de un dominio o en una subcarpeta. Subir el contenido de `dist/` a cualquier hosting estático:

- **Netlify / Cloudflare Pages / Vercel**: build `npm run build`, directorio de salida `dist`.
- **GitHub Pages**: publicar `dist/` (rama `gh-pages` o acción de Pages).
- **Hosting tradicional / cPanel**: subir el contenido de `dist/` por FTP.

Antes de publicar: completar `VITE_SITE_URL` en `.env` y las fotos reales. No hay variables secretas ni backend. *(Esta entrega no publica nada ni hace push; el despliegue es decisión del dueño del proyecto.)*

## Documentación

- [Design system](docs/DESIGN_SYSTEM.md) · [Decisiones](docs/DECISIONES.md) · [Validaciones](docs/VALIDACIONES.md) · [Pendientes](PENDIENTES.md)
