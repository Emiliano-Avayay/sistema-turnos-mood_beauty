import { CalendarCheck, CalendarClock, CalendarX, Clock, MapPin, Wallet } from 'lucide-react'
import type { ReactNode } from 'react'
import { business, policies } from '../config/business'
import { Cherries, InstagramIcon, WhatsAppIcon } from '../components/decor'
import { Button } from '../components/ui/Button'
import { Container, SectionHeading } from '../components/ui/Layout'
import { describeSchedule } from '../lib/dates'
import { buildContactUrl } from '../lib/whatsapp'

const policyIcons: Record<string, ReactNode> = {
  confirmacion: <CalendarCheck className="h-5 w-5" strokeWidth={1.7} />,
  cancelacion: <CalendarX className="h-5 w-5" strokeWidth={1.7} />,
  sena: <Wallet className="h-5 w-5" strokeWidth={1.7} />,
  reprogramacion: <CalendarClock className="h-5 w-5" strokeWidth={1.7} />,
  tolerancia: <Clock className="h-5 w-5" strokeWidth={1.7} />,
  direccion: <MapPin className="h-5 w-5" strokeWidth={1.7} />,
}

export function Contact() {
  const ig = business.instagram.handle

  return (
    <section id="contacto" aria-labelledby="contacto-titulo" className="relative bg-blush-200/55 py-12 sm:py-20">
      <Container>
        <SectionHeading
          id="contacto-titulo"
          title="Políticas y contacto"
          subtitle="Para que tu visita sea cómoda para las dos."
        />

        <div className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_1fr] lg:items-start">
          <ul className="paper grid gap-x-6 divide-y divide-blush-300/80 rounded-3xl px-5 py-2 sm:grid-cols-2 sm:divide-y-0 sm:px-6">
            {policies.map((p) => (
              <li key={p.id} className="flex gap-3 py-3.5 sm:border-b sm:border-blush-300/70 sm:[&:nth-last-child(-n+2)]:border-b-0">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush-200 text-wine-600">
                  {policyIcons[p.id] ?? <Clock className="h-5 w-5" />}
                </span>
                <span className="leading-snug">
                  <strong className="block text-wine-800">{p.title}</strong>
                  <span className="text-[0.93rem] text-ink-soft">{p.text}</span>
                </span>
              </li>
            ))}
          </ul>

          <div className="paper relative overflow-hidden rounded-3xl p-6">
            <Cherries className="pointer-events-none absolute -right-2 -top-2 h-20 w-20 rotate-12 opacity-90" />
            <h3 className="font-script text-4xl leading-[1.15] text-wine-700">Escribime</h3>
            <p className="mt-1 max-w-[16rem] text-ink-soft">
              Consultas, fotos de referencia y confirmación de turnos: todo por WhatsApp.
            </p>
            <div className="mt-4 grid gap-2.5">
              <Button
                href={buildContactUrl()}
                target="_blank"
                rel="noopener noreferrer"
                full
                size="lg"
                iconLeft={<WhatsAppIcon className="h-6 w-6" />}
              >
                Escribime por WhatsApp
              </Button>
              {business.whatsapp.displayNumber ? (
                <p className="text-center text-sm font-bold text-wine-800">{business.whatsapp.displayNumber}</p>
              ) : null}
              {ig ? (
                <Button
                  href={business.instagram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="soft"
                  full
                  iconLeft={<InstagramIcon className="h-5 w-5" />}
                >
                  @{ig}
                </Button>
              ) : null}
            </div>
            <ul className="mt-5 space-y-3 border-t border-blush-300 pt-4 text-[0.95rem]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-wine-500" />
                <span>
                  <strong className="text-wine-800">{business.location}</strong>
                  <span className="block text-sm text-ink-soft">Te paso la dirección exacta por WhatsApp al confirmar tu turno.</span>
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-wine-500" />
                <span>
                  <strong className="text-wine-800">Lunes a sábado</strong>
                  <span className="block text-sm text-ink-soft">
                    Horarios habituales — {describeSchedule()} La disponibilidad cambia semanalmente.
                  </span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}
