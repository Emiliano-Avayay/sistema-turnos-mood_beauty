import { MapPin } from 'lucide-react'
import { about, business } from '../config/business'
import { aboutPhoto } from '../config/photos'
import { Bow, Sparkle } from '../components/decor'
import { Container, SectionHeading } from '../components/ui/Layout'
import { Photo } from '../components/ui/Photo'

export function About() {
  return (
    <section id="sobre-mi" aria-labelledby="sobre-mi-titulo" className="py-12 sm:py-20">
      <Container className="grid items-center gap-8 md:grid-cols-[auto_1fr] md:gap-14">
        <div className="relative mx-auto h-52 w-52 sm:h-64 sm:w-64">
          <div className="absolute inset-0 -rotate-6 rounded-full border-2 border-dashed border-wine-400/60" />
          <div className="absolute inset-2 overflow-hidden rounded-full border-4 border-white bg-blush-200 shadow-[var(--shadow-photo)]">
            <Photo slot={aboutPhoto} kind="person" compact />
          </div>
          <Bow className="absolute -right-3 -top-1 w-16 rotate-[14deg] text-wine-700 drop-shadow-sm" />
          <Sparkle className="absolute -left-2 bottom-6 h-5 w-5 animate-twinkle text-wine-400" />
        </div>

        <div>
          <SectionHeading id="sobre-mi-titulo" title="Sobre mí" />
          <p className="mt-3 text-lg font-bold text-wine-800 sm:text-xl">{about.greeting}</p>
          {about.paragraphs.map((p) => (
            <p key={p} className="mt-2 max-w-xl text-[1.05rem] leading-relaxed text-ink">
              {p}
            </p>
          ))}
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-blush-200 px-4 py-2 font-bold text-wine-800">
            <MapPin className="h-4 w-4 text-wine-500" /> {business.location}
          </p>
          <p className="mt-3 max-w-xl text-sm text-ink-soft">
            La dirección exacta se informa por WhatsApp después de confirmar el turno.
          </p>
        </div>
      </Container>
    </section>
  )
}
