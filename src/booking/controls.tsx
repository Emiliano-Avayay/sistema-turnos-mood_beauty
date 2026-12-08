/** Controles reutilizables del configurador: opciones, cantidad, campos y avisos. */
import { Check, Info, Minus, Plus, TriangleAlert } from 'lucide-react'
import type { InputHTMLAttributes, ReactNode } from 'react'

/** Opción seleccionable (radio/checkbox nativo → teclado y lectores de pantalla gratis). */
export function OptionCard({
  type = 'radio',
  name,
  checked,
  onChange,
  disabled,
  children,
  className = '',
  ...rest
}: {
  type?: 'radio' | 'checkbox'
  name?: string
  checked: boolean
  onChange: () => void
  disabled?: boolean
  children: ReactNode
  className?: string
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'name' | 'checked' | 'onChange' | 'disabled' | 'children'>) {
  return (
    <label
      className={`relative block rounded-2xl border-2 p-3.5 transition duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-wine-500/40 ${
        disabled
          ? 'cursor-not-allowed border-blush-300/70 bg-blush-100 opacity-60'
          : checked
            ? 'cursor-pointer border-wine-700 bg-white shadow-soft'
            : 'cursor-pointer border-blush-300 bg-cream hover:border-blush-500 hover:bg-white'
      } ${className}`}
    >
      <input
        type={type}
        name={name}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="peer sr-only"
        {...rest}
      />
      {children}
      <span
        aria-hidden="true"
        className={`absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-wine-700 text-white transition ${
          checked ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={3.5} />
      </span>
    </label>
  )
}

/** Chip de opción corta (horarios, tipos de trenza). */
export function ChoiceChip({
  type = 'radio',
  name,
  checked,
  onChange,
  disabled,
  children,
}: {
  type?: 'radio' | 'checkbox'
  name?: string
  checked: boolean
  onChange: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <label
      className={`relative inline-flex min-h-11 items-center justify-center rounded-full border-2 px-4 text-[0.95rem] font-bold transition duration-200 has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-wine-500/40 ${
        disabled
          ? 'cursor-not-allowed border-blush-300/60 bg-blush-100 text-ink-soft/60 line-through decoration-1'
          : checked
            ? 'cursor-pointer border-wine-700 bg-wine-700 text-white shadow-soft'
            : 'cursor-pointer border-blush-300 bg-cream text-wine-700 hover:border-blush-500 hover:bg-white'
      }`}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} disabled={disabled} className="peer sr-only" />
      {children}
    </label>
  )
}

export function QuantityStepper({
  label,
  value,
  min,
  max,
  onChange,
  unit,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
  unit: (n: number) => string
}) {
  const btn =
    'grid h-12 w-12 place-items-center rounded-full border-2 border-wine-700/70 text-wine-700 transition hover:bg-blush-200 active:scale-95 disabled:border-blush-300 disabled:text-wine-700/40 disabled:hover:bg-transparent'
  return (
    <div role="group" aria-label={label} className="flex items-center gap-4">
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label="Una menos">
        <Minus className="h-5 w-5" />
      </button>
      <output aria-live="polite" className="min-w-[6.5rem] text-center">
        <span className="block text-3xl font-extrabold leading-none tabular-nums text-wine-700">{value}</span>
        <span className="text-sm text-ink-soft">{unit(value)}</span>
      </output>
      <button type="button" className={btn} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label="Una más">
        <Plus className="h-5 w-5" />
      </button>
    </div>
  )
}

export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[0.95rem] font-bold text-wine-800">
        {label}
      </label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-ink-soft">
          {hint}
        </p>
      ) : null}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  )
}

export function FieldError({ id, message }: { id?: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} role="alert" className="mt-1.5 flex items-start gap-1.5 text-sm font-semibold text-cherry">
      <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </p>
  )
}

export function InfoNote({
  children,
  tone = 'info',
  icon,
  className = '',
}: {
  children: ReactNode
  tone?: 'info' | 'warn'
  icon?: ReactNode
  className?: string
}) {
  return (
    <div
      className={`flex items-start gap-2.5 rounded-2xl px-3.5 py-3 text-[0.92rem] leading-snug ${
        tone === 'warn' ? 'bg-blush-200 text-wine-900' : 'bg-blush-100 text-ink-soft ring-1 ring-blush-300'
      } ${className}`}
    >
      <span className="mt-0.5 shrink-0 text-wine-500">{icon ?? <Info className="h-4 w-4" />}</span>
      <div>{children}</div>
    </div>
  )
}
