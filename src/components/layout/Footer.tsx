import { business } from '../../config/business'
import { navLinks } from '../../config/nav'
import { Heart, InstagramIcon, WhatsAppIcon } from '../decor'
import { buildContactUrl } from '../../lib/whatsapp'
import { Container } from '../ui/Layout'
import { Logo } from '../ui/Logo'

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="bg-wine-900 pb-28 pt-10 text-blush-200 lg:pb-10">
      <Container className="flex flex-col items-center gap-5 text-center">
        <Logo className="text-[3.2rem] !text-white [&_svg]:!text-blush-300" />
        <p className="flex items-center gap-2 font-serif text-lg italic text-blush-200">
          {business.slogan} <Heart className="h-4 w-4" />
        </p>
        <nav aria-label="Pie de página">
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-[0.95rem] font-bold">
            {navLinks.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="rounded-md px-1 py-1.5 transition hover:text-white hover:underline">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <ul className="flex flex-wrap justify-center gap-3 text-[0.95rem] font-bold">
          <li>
            <a href={buildContactUrl()} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-blush-300/60 px-4 transition hover:bg-white/10 hover:text-white">
              <WhatsAppIcon className="h-5 w-5" /> WhatsApp
            </a>
          </li>
          {business.instagram.url ? (
            <li>
              <a href={business.instagram.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-blush-300/60 px-4 transition hover:bg-white/10 hover:text-white">
                <InstagramIcon className="h-5 w-5" /> @{business.instagram.handle}
              </a>
            </li>
          ) : null}
        </ul>
        <p className="text-sm text-blush-300/90">
          © {YEAR} {business.name} · {business.location}
        </p>
      </Container>
    </footer>
  )
}
