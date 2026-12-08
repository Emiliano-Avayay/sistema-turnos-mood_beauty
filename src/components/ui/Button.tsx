import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'soft' | 'outline' | 'ghost'
type Size = 'sm' | 'md' | 'lg'

interface CommonProps {
  variant?: Variant
  size?: Size
  /** Ícono a la izquierda / derecha (decorativos). */
  iconLeft?: ReactNode
  iconRight?: ReactNode
  full?: boolean
  children: ReactNode
}

type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type LinkProps = CommonProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; disabled?: boolean }

const base =
  'inline-flex items-center justify-center gap-2.5 rounded-full font-bold tracking-wide whitespace-nowrap select-none ' +
  'transition duration-200 ease-out active:scale-[0.98] ' +
  'disabled:bg-blush-300 disabled:text-wine-700/55 disabled:shadow-none disabled:active:scale-100 aria-disabled:opacity-60'

const sizes: Record<Size, string> = {
  sm: 'min-h-10 px-4 text-sm',
  md: 'min-h-12 px-6 text-base',
  lg: 'min-h-14 px-7 text-[1.05rem] sm:text-lg',
}

const variants: Record<Variant, string> = {
  primary:
    'bg-wine-700 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_12px_22px_-12px_rgb(122_26_60/0.9)] ' +
    'hover:bg-wine-600 hover:-translate-y-px',
  soft: 'border border-blush-300 bg-blush-200 text-wine-700 hover:bg-blush-300',
  outline: 'border-2 border-wine-700/70 text-wine-700 hover:bg-blush-200',
  ghost: 'text-wine-700 hover:bg-blush-200',
}

function classesFor(c: CommonProps & { className?: string }): string {
  const { variant = 'primary', size = 'md', full, className = '' } = c
  return `${base} ${sizes[size]} ${variants[variant]} ${full ? 'w-full !whitespace-normal text-center leading-tight' : ''} ${className}`
}

function Content({ iconLeft, iconRight, children }: CommonProps) {
  return (
    <>
      {iconLeft}
      <span>{children}</span>
      {iconRight}
    </>
  )
}

export function Button(props: ButtonProps | LinkProps) {
  if (props.href !== undefined) {
    const { variant, size, iconLeft, iconRight, full, children, className, href, disabled, ...anchor } = props
    return (
      <a
        href={href}
        className={classesFor({ variant, size, full, className, children })}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        {...anchor}
      >
        <Content iconLeft={iconLeft} iconRight={iconRight}>
          {children}
        </Content>
      </a>
    )
  }

  const { variant, size, iconLeft, iconRight, full, children, className, type = 'button', ...button } = props
  return (
    <button type={type} className={classesFor({ variant, size, full, className, children })} {...button}>
      <Content iconLeft={iconLeft} iconRight={iconRight}>
        {children}
      </Content>
    </button>
  )
}
