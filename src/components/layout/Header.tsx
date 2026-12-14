import { CalendarCheck, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { business } from '../../config/business'
import { navLinks } from '../../config/nav'
import { buildContactUrl } from '../../lib/whatsapp'
import { InstagramIcon, Sparkle, WhatsAppIcon } from '../decor'
import { Button } from '../ui/Button'
import { Logo } from '../ui/Logo'

export function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        toggleRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const iconBtn =
    'grid h-12 w-12 place-items-center rounded-full text-wine-700 transition hover:bg-blush-200 active:scale-95'

  return (
    <header
      className={`sticky top-0 z-40 bg-blush-100/95 transition-shadow duration-300 ${
        scrolled || open ? 'shadow-[0_6px_20px_-14px_rgb(122_26_60/0.5)]' : ''
      }`}
    >
      <div className="mx-auto grid h-16 w-full max-w-6xl grid-cols-[3rem_1fr_3rem] items-center px-3 sm:px-6 lg:h-[4.5rem] lg:grid-cols-[auto_1fr_auto] lg:gap-8">
        <button
          ref={toggleRef}
          type="button"
          className={`${iconBtn} lg:hidden`}
          aria-expanded={open}
          aria-controls="menu-movil"
          aria-label={open ? 'Cerrar menú' : 'Abrir menú'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        <a
          href="#inicio"
          className="justify-self-center rounded-xl py-1 lg:justify-self-start"
          onClick={() => setOpen(false)}
        >
          <Logo variant="wordmark" className="h-10 w-auto sm:h-11 lg:h-12 xl:h-14" />
        </a>

        <nav aria-label="Principal" className="hidden items-center justify-center gap-1 lg:flex">
          {navLinks.slice(1).map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="rounded-full px-3.5 py-2 text-[0.95rem] font-bold text-wine-800 transition hover:bg-blush-200"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="justify-self-end">
          <a href="#reservar" aria-label="Reservar turno" className={`${iconBtn} lg:hidden`}>
            <CalendarCheck className="h-6 w-6" />
          </a>
          <div className="hidden items-center gap-2 lg:flex">
            {business.instagram.url ? (
              <a
                href={business.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram @${business.instagram.handle}`}
                className={iconBtn}
              >
                <InstagramIcon className="h-6 w-6" />
              </a>
            ) : null}
            <Button href="#reservar" size="md">
              Reservar turno
            </Button>
          </div>
        </div>
      </div>

      {open ? (
        <nav
          id="menu-movil"
          aria-label="Menú móvil"
          className="absolute inset-x-0 top-full border-t border-blush-300 bg-blush-100 px-6 pb-7 pt-3 shadow-[0_24px_30px_-20px_rgb(122_26_60/0.5)] lg:hidden"
        >
          <ul className="divide-y divide-dotted divide-wine-400/40">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="font-script flex items-center justify-between py-2.5 text-[2.1rem] leading-[1.2] text-wine-700"
                >
                  {l.label}
                  <Sparkle className="h-3.5 w-3.5 text-wine-400" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2.5">
            <Button href="#reservar" full onClick={() => setOpen(false)}>
              Reservar turno
            </Button>
            <Button
              href={buildContactUrl()}
              variant="soft"
              full
              target="_blank"
              rel="noopener noreferrer"
              iconLeft={<WhatsAppIcon className="h-5 w-5" />}
            >
              Escribime por WhatsApp
            </Button>
            {business.instagram.handle ? (
              <Button
                href={business.instagram.url}
                variant="ghost"
                full
                target="_blank"
                rel="noopener noreferrer"
                iconLeft={<InstagramIcon className="h-5 w-5" />}
              >
                @{business.instagram.handle}
              </Button>
            ) : null}
          </div>
        </nav>
      ) : null}
    </header>
  )
}
