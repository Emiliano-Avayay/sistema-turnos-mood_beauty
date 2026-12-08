# Decisiones de diseño y técnicas

## Visuales

- **Referencias, no calcos.** Las 4 imágenes marcaron paleta, jerarquía, composición (polaroids con moño y cerezas, títulos manuscritos, píldoras bordó) y la lógica de reserva. Nada se usa como imagen: todo es HTML/CSS/SVG real. La pantalla de fidelización (cuenta de "Camila", progreso, gift card) se tomó solo como estética: Mood Points es informativo.
- **Estilo base (skill `ui-ux-pro-max`)**: "Soft UI Evolution", claro, mucho aire, sombras suaves, sin glassmorphism ni gradientes. La skill propuso Playfair + Inter; se descartó por genérica y se eligió un trío propio (Mea Culpa / Pinyon Script / Nunito) probado en pantalla frente a otras 8 manuscritas.
- **Menos tarjetas.** Servicios usa tarjetas livianas solo donde hay acción (elegir); el resto (tipos de trenza, políticas, puntos) son listas y chips. Los combos tienen forma de "ticket" (borde punteado + moño) para distinguirse.
- **Honestidad visual.** Solo se muestran fotos reales de Mood Beauty (uñas). Donde no hay foto (trenzas, Magalí) se usa una ilustración decorativa sin texto; nunca fotos ajenas. Las fotos de uñas no se asocian a una técnica concreta. No hay reseñas inventadas.
- **Logotipo provisorio** de tipografía + moño, fácil de reemplazar; el moño se omite en el logo de la cabecera por legibilidad.

## UX del configurador

- **Pasos cortos** (4) con barra fija de acciones en móvil (total siempre visible + "Continuar"). En escritorio, resumen del pedido fijo a la derecha.
- **Controles nativos** (radio/checkbox) con estilo propio: teclado, lectores de pantalla y foco correctos sin ARIA extra.
- **Validación al avanzar** con mensajes junto al campo (`role="alert"`) y desplazamiento al primer error; el botón final no se desactiva: al tocarlo con datos faltantes lleva al primer paso con errores.
- **Promociones**: se aplican solo si la clienta las elige. Si su combinación admite una promo y ahorra dinero, se **sugiere** con el ahorro; si la promo saldría más cara (p. ej. semi + 1 trenza), no se sugiere. Con >4 trenzas la promo deja de aplicar y se suman precios individuales.
- **Fecha y horario**: calendario propio (sin dependencias) con día de atención, anticipación mínima de 5 h y máxima de 45 días calculadas en la **zona horaria del negocio** (UTC-3 fijo), no la del dispositivo.
- **Mensaje de WhatsApp** generado desde el *mismo* desglose de precios que muestra el resumen (una sola fuente de verdad). Redacción siempre como solicitud ("queda sujeta a tu confirmación").
- **Sin número configurado**, el enlace es `https://wa.me/?text=…` (no apunta a un número inventado).

## Técnicas

- **Stack**: React 19 + Vite 8 + TypeScript + Tailwind v4 (`@theme` como design system) + lucide-react. Dependencias de ejecución: solo `react`, `react-dom`, `lucide-react`. Todo lo demás es de desarrollo (tipografías autoalojadas con `@fontsource`, Vitest, oxlint, Playwright, axe).
- **Lógica pura y testeable** en `src/lib` (precios, fechas, validación, WhatsApp) y reducer puro en `src/booking/state.ts`. La UI solo conecta.
- **Estado**: `useReducer` + context; sin librerías de estado ni de formularios.
- **Sitio estático** con `base: './'`; Instagram y la imagen social dependen de configuración, no de código.
- **Rendimiento**: JS ~94 kB gzip, CSS ~11 kB gzip, fuentes por subconjuntos (`unicode-range`), imágenes con `loading="lazy"`/`decoding="async"` y proporciones reservadas (sin CLS).
- **Cosas que NO se hicieron a propósito**: backend, agenda, bloqueo de horarios, duración de servicios, almacenamiento/adjunto de fotos, cuentas, saldos de puntos, gift cards, señas automáticas.

## Hallazgos durante la validación (ya corregidos)

- El paso 4 desbordaba en móviles por un botón con `nowrap`; el chequeo automático inicial lo ignoraba por estar recortado → se endureció el detector y el botón ahora ocupa todo el ancho y puede envolver el texto.
- La promo no informaba el tipo de trenza en el mensaje → ahora el detalle incluye cantidad y tipo.
- axe detectó una grilla ARIA incompleta en el calendario, un contraste bajo, listas de definición inválidas y etiquetas que no coincidían con el texto visible → corregidos (el calendario es ahora una `<table>` semántica).
