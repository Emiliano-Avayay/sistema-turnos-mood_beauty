/** Clases compartidas de los campos de formulario del configurador. */
export const inputClass = (invalid: boolean) =>
  `h-12 w-full rounded-2xl border-2 bg-white px-4 text-base text-ink placeholder:text-ink-soft/70 transition focus:border-wine-600 focus:outline-none focus:ring-4 focus:ring-wine-500/25 ${
    invalid ? 'border-cherry' : 'border-blush-300'
  }`
