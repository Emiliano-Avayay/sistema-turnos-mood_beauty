import { ArrowRight, CalendarCheck, MapPin, MessageCircleHeart } from 'lucide-react'
import { business } from '../config/business'
import { heroPhotos } from '../config/photos'
import { Bow, BraidIcon, Cherries, Heart, NailPolishIcon, Ribbon, Sparkle } from '../components/decor'
import { Button } from '../components/ui/Button'
import { Container } from '../components/ui/Layout'
import { Logo } from '../components/ui/Logo'
import { Photo } from '../components/ui/Photo'

function HeroCollage() {
  return (
    <div className="relative mx-auto aspect-[1/0.95] w-full max-w-md lg:max-w-[34rem]">
      {/* Mancha rosada de fondo */}
      <div className="absolute inset-x-[-4%] bottom-[2%] top-[10%] rounded-[46%_54%_48%_52%/52%_46%_54%_48%] bg-blush-300/70" />

      {/* Polaroid principal */}
      <figure className="polaroid absolute left-[3%] top-[12%] w-[53%] -rotate-[4deg]">
        <div className="aspect-[4/5] overflow-hidden bg-blush-200">
          <Photo slot={heroPhotos.primary} kind="nails" priority />
        </div>
        <Bow className="absolute -left-[9%] -top-[9%] w-[40%] -rotate-[18deg] text-wine-700 drop-shadow-sm" />
      </figure>

      {/* Polaroid de trenzas */}
      <figure className="polaroid absolute right-[2%] top-[3%] w-[48%] rotate-[3.5deg]">
        <div className="aspect-[4/5] overflow-hidden bg-blush-200">
          <Photo slot={heroPhotos.secondary} kind="braids" priority />
        </div>
      </figure>

      <Cherries className="absolute bottom-[4%] left-[41%] w-[20%] -rotate-6 animate-float drop-shadow-md [--r:-6deg]" />
      <Sparkle className="absolute left-[44%] top-[34%] h-6 w-6 animate-twinkle text-white drop-shadow" />
      <Sparkle className="absolute right-[2%] top-[56%] h-4 w-4 animate-twinkle text-wine-400 [animation-delay:1.2s]" />
      <Sparkle className="absolute left-[2%] top-[70%] h-5 w-5 animate-twinkle text-wine-400 [animation-delay:2s]" />
    </div>
  )
}

export function Hero() {
  return (
    <section id="inicio" aria-labelledby="hero-titulo" className="relative overflow-x-clip pb-12 pt-6 sm:pb-16 sm:pt-10 lg:pb-24">
      {/* Cinta decorativa en la esquina */}
      <Ribbon className="pointer-events-none absolute -right-8 -top-2 h-72 w-24 rotate-[8deg] text-wine-500/80 sm:right-0 sm:h-96 sm:w-28" />
      <Ribbon className="pointer-events-none absolute -left-12 bottom-24 hidden h-64 w-20 -rotate-[24deg] text-wine-500/35 lg:block" />

      <Container className="relative">
        <div className="grid items-center gap-7 lg:grid-cols-[1fr_1.02fr] lg:gap-14">
          {/* Texto */}
          <div className="rise text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
            <h1 id="hero-titulo" className="sr-only">
              {business.name}: uñas y trenzas en {business.location}
            </h1>
            <Logo className="mx-auto mt-3 text-[5.4rem] sm:text-[7rem] lg:mx-0 lg:text-[8.6rem]" />
            <p className="mt-2 flex items-center justify-center gap-2 font-serif text-xl italic text-wine-800 sm:text-2xl lg:justify-start">
              {business.slogan}
              <Heart className="h-5 w-5 text-wine-500" />
            </p>
            <p className="mx-auto mt-4 hidden max-w-md text-lg text-ink-soft lg:mx-0 lg:block">
              Uñas impecables y trenzas que siempre suman. Armá tu solicitud en pocos pasos y envíala por WhatsApp.
            </p>

            <ul className="mt-5 hidden flex-wrap items-center gap-2 lg:flex" aria-label="Datos rápidos">
              <HeroFact icon={<CalendarCheck className="h-4 w-4" />}>Lunes a sábado</HeroFact>
              <HeroFact icon={<MapPin className="h-4 w-4" />}>{business.location}</HeroFact>
              <HeroFact icon={<MessageCircleHeart className="h-4 w-4" />}>Turnos por WhatsApp</HeroFact>
            </ul>
          </div>

          {/* Collage de fotos */}
          <div className="rise [animation-delay:120ms] lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <HeroCollage />
          </div>

          {/* CTAs */}
          <div id="hero-cta" className="rise mx-auto w-full max-w-md [animation-delay:200ms] lg:col-start-1 lg:row-start-2 lg:mx-0 lg:self-start lg:max-w-lg">
            <Button href="#reservar" size="lg" full iconLeft={<CalendarCheck className="h-6 w-6" />} iconRight={<ArrowRight className="h-5 w-5" />}>
              Reservar turno
            </Button>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Button
                href="#servicios-unas"
                variant="soft"
                iconLeft={<NailPolishIcon className="h-5 w-5" />}
                iconRight={<ArrowRight className="h-4 w-4" />}
              >
                Uñas
              </Button>
              <Button
                href="#servicios-trenzas"
                variant="soft"
                iconLeft={<BraidIcon className="h-5 w-5" />}
                iconRight={<ArrowRight className="h-4 w-4" />}
              >
                Trenzas
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

function HeroFact({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="inline-flex items-center gap-1.5 rounded-full bg-blush-200 px-3 py-1.5 text-sm font-bold text-wine-800">
      <span className="text-wine-500">{icon}</span>
      {children}
    </li>
  )
}
