# Design system — Mood Beauty

Dirección artística: **coquette urbana, artesanal y personal**. Bordó profundo + rosas empolvados sobre blanco cálido, lettering manuscrito para los títulos y una tipografía redondeada muy legible para todo lo funcional (precios, formularios, políticas). La decoración (moños, cerezas, destellos, corazones, líneas dibujadas) es identidad de marca, pero **nunca** compite con la navegación ni con el configurador.

Los tokens viven en [`src/index.css`](../src/index.css) (bloque `@theme` de Tailwind v4). Los elementos decorativos están en [`src/components/decor`](../src/components/decor/index.tsx).

## 1. Color

| Token | Hex | Uso |
|---|---|---|
| `ink` | `#4a1128` | Texto principal (contraste 13.5:1 sobre `blush-100`) |
| `ink-soft` | `#7d4a5c` | Texto secundario (6.3:1 sobre `blush-100`, 5.6:1 sobre `blush-200`) |
| `wine-700` | `#7b1a3c` | **Acción principal**, lettering, precios (10.2:1 con texto blanco) |
| `wine-600 / 500 / 400` | `#8c2547 / #a02a52 / #b8436a` | Hover, íconos, adornos |
| `wine-900 / 800` | `#5a1431 / #6d1737` | Títulos densos, pie de página |
| `blush-100` | `#fdf0f3` | Fondo de página |
| `blush-200 / 300` | `#fbe0e8 / #f6c9d6` | Superficies, chips, bordes suaves |
| `blush-400 / 500` | `#ecaabd / #dd869f` | Bordes activos, adornos |
| `cream` | `#fffbf8` | Tarjetas "papel" (blanco cálido) |
| `cherry` | `#a1122e` | Cerezas y **errores** (7.9:1 con blanco) |
| `leaf` | `#6f8a5b` | Hoja de las cerezas |

Reglas: el bordó es el único color de acción; el rosa nunca lleva texto largo de bajo contraste; el error usa `cherry` + ícono + texto (no solo color).

## 2. Tipografía (autoalojada con `@fontsource`, sin pedidos externos)

| Rol | Fuente | Clase | Uso |
|---|---|---|---|
| Logotipo | **Mea Culpa** | `font-logo` | Solo la palabra "Mood" |
| Títulos | **Pinyon Script** | `font-script` | Secciones y subtítulos (≥ 2.1 rem; nunca párrafos) |
| Acento editorial | **Cormorant Garamond** *italic* | `font-serif` | Slogan |
| Interfaz y texto | **Nunito** (variable) | `font-sans` | Todo lo funcional: precios, formularios, botones, políticas |

Cuerpo base 16 px (inputs 16 px para evitar el zoom de iOS), `line-height` 1.55, `text-wrap: balance/pretty`. Los números de precio **no** usan script (legibilidad).

## 3. Espaciado, forma y elevación

- Contenedor `max-w-6xl`, gutters 20 px (móvil) / 32 px (≥ 640).
- Secciones: `py-12` móvil, `py-20` desktop. Alternan fondo `blush-100` y `blush-200/55` para separar sin líneas duras.
- Radios: botones y chips **pill**; tarjetas `rounded-3xl`; tarjeta del configurador `rounded-[2rem]`.
- Sombras suaves teñidas de bordó: `--shadow-soft`, `--shadow-lift`, `--shadow-photo`. Sin glassmorphism ni gradientes decorativos (el único gradiente es la trama diagonal de los placeholders).

## 4. Componentes

| Componente | Archivo | Notas |
|---|---|---|
| `Button` | `components/ui/Button.tsx` | `primary` · `soft` · `outline` · `ghost`; tamaños `sm/md/lg`; renderiza `<a>` si hay `href`. Estados hover, focus-visible, active (`scale .98`), disabled. Mínimo 40–56 px de alto. |
| `SectionHeading` / `ScriptSubheading` / `PriceTag` | `components/ui/Layout.tsx` | Título script + corazón + línea ondulada + destello. |
| `Logo` | `components/ui/Logo.tsx` | **Provisorio** (tipografía + moño). Se escala con `font-size`. |
| `Photo` / `PhotoPlaceholder` | `components/ui/Photo.tsx` | Foto real (`loading="lazy"`, `decoding="async"`) o ilustración decorativa rosada (sin texto) cuando no hay foto. |
| Polaroid | clase `.polaroid` | Marco blanco para fotos del hero y la galería. |
| `OptionCard` / `ChoiceChip` | `booking/controls.tsx` | Radios/checkbox **nativos** (teclado y lectores gratis) con estilo propio. |
| `QuantityStepper`, `Field`, `FieldError`, `InfoNote` | `booking/controls.tsx` | Controles del configurador. Objetivos táctiles ≥ 44 px. |

## 5. Decoración

`Bow` (moño de satén), `Cherries`, `Sparkle`, `Heart` (trazo a mano), `Squiggle` (línea ondulada), `BowDivider`, `Wave`, `Ribbon`, `NailPolishIcon`, `BraidIcon`, `WhatsAppIcon`, `InstagramIcon`. Son SVG propios que heredan `currentColor`, con `aria-hidden` y `pointer-events-none` cuando flotan. Máximo 1–2 adornos grandes por pantalla; se ocultan o reducen en móviles chicos.

## 6. Movimiento

- Entrada del hero (`rise`, 0,7 s), destellos (`twinkle`) y cerezas (`float`) muy sutiles; transiciones de 150–300 ms.
- `prefers-reduced-motion: reduce` desactiva animaciones, transiciones y scroll suave.
- Sin animar `width/height`; solo `opacity`/`transform`.

## 7. Accesibilidad

- Contraste AA verificado (ver tabla de color) + auditoría **axe-core** automática (`npm run a11y`): 0 violaciones WCAG 2.1 A/AA en 10 estados.
- Enlace "Saltar al contenido", landmarks (`header`, `main`, `footer`, `nav` con nombre), un solo `h1`.
- Foco visible en todo (anillo bordó de 3 px), navegación completa por teclado, `aria-current="step"` en el stepper, `aria-live` en cantidades y errores (`role="alert"`).
- Formularios: etiquetas visibles, errores junto al campo, `autocomplete`/`enterkeyhint`, 16 px.
- Galería ampliada con `<dialog>` nativo (foco atrapado, Escape, flechas).

## 8. Breakpoints

Mobile-first. Cambios de layout principales en `md` (768) y `lg` (1024): hero a dos columnas, navegación de escritorio, resumen del pedido fijo al costado del configurador. Validado en 320, 375, 390, 430, 768, 1366×768 y 1440.
