import type { ReactNode } from 'react'
import { Heart, Sparkle, Squiggle } from '../decor'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}>{children}</div>
}

/** Título de sección en lettering manuscrito con adornos. */
export function SectionHeading({
  id,
  title,
  subtitle,
  focusable = false,
  className = '',
}: {
  id?: string
  focusable?: boolean
  title: string
  subtitle?: ReactNode
  className?: string
}) {
  return (
    <header className={className}>
      <div className="flex items-center gap-3 text-wine-700">
        <h2
          id={id}
          tabIndex={focusable ? -1 : undefined}
          className="font-script pb-1 text-[2.75rem] leading-[1.15] outline-none sm:text-6xl"
        >
          {title}
        </h2>
        <Heart className="h-5 w-5 shrink-0 translate-y-1 text-wine-500" />
        <Squiggle className="h-2.5 w-0 min-w-8 flex-1 text-wine-400/55" />
        <Sparkle className="h-4 w-4 shrink-0 animate-twinkle text-wine-400" />
      </div>
      {subtitle ? <p className="mt-1 max-w-2xl text-ink-soft sm:text-lg">{subtitle}</p> : null}
    </header>
  )
}

/** Subtítulo manuscrito más chico (dentro de una sección). */
export function ScriptSubheading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h3 id={id} className="font-script flex items-center gap-2 text-5xl leading-[1.15] text-wine-700">
      {children}
      <Heart className="h-4 w-4 text-wine-500" />
    </h3>
  )
}

/** Etiqueta de precio en forma de píldora bordó. */
export function PriceTag({
  amount,
  prefix,
  suffix,
  className = '',
}: {
  amount: string
  prefix?: string
  suffix?: string
  className?: string
}) {
  return (
    <span
      className={`inline-flex items-baseline gap-1 rounded-full bg-wine-700 px-3.5 py-1 text-[0.95rem] font-extrabold tabular-nums text-white ${className}`}
    >
      {prefix ? <span className="text-xs font-semibold opacity-90">{prefix}</span> : null}
      {amount}
      {suffix ? <span className="text-xs font-semibold opacity-90">{suffix}</span> : null}
    </span>
  )
}
