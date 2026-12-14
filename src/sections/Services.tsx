import { ArrowRight, BookOpen, Check, Info } from 'lucide-react'
import {
  braidNotes,
  braidOptions,
  braidStyles,
  nailAddon,
  nailGlossary,
  nailServices,
  promos,
} from '../config/business'
import { braidsShowcase, nailsShowcase, servicePhotos } from '../config/photos'
import type { BraidOption, PhotoSlot } from '../config/types'
import { useBooking } from '../booking/context'
import type { Preset } from '../booking/state'
import { Bow, BraidIcon, NailPolishIcon, Sparkle } from '../components/decor'
import { Button } from '../components/ui/Button'
import { Container, PriceTag, ScriptSubheading, SectionHeading } from '../components/ui/Layout'
import { Photo, type PhotoKind } from '../components/ui/Photo'
import { formatARS, formatNumberAR } from '../lib/format'
import { getNailService } from '../lib/pricing'

function ServiceCard({
  name,
  description,
  conditions,
  photoId,
  kind,
  price,
  onChoose,
  action,
}: {
  name: string
  description: string
  conditions?: string[]
  photoId: string
  kind: PhotoKind
  price: React.ReactNode
  onChoose: () => void
  action: string
}) {
  return (
    <article className="paper flex gap-3.5 rounded-3xl p-3 sm:gap-4 sm:p-3.5">
      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-2xl bg-blush-200 sm:h-32 sm:w-28">
        <Photo slot={servicePhotos[photoId]} kind={kind} compact />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <h4 className="text-lg font-extrabold leading-tight text-wine-800">{name}</h4>
        <p className="mt-0.5 text-[0.93rem] leading-snug text-ink-soft">{description}</p>
        {conditions?.length ? (
          <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Para hacerlo necesitás">
            {conditions.map((c) => (
              <li
                key={c}
                className="inline-flex items-center gap-1 rounded-full bg-blush-200 px-2.5 py-1 text-[0.8rem] font-bold leading-tight text-wine-800"
              >
                <Check className="h-3.5 w-3.5 shrink-0 text-wine-500" strokeWidth={2.4} aria-hidden="true" />
                {c}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2.5">
          {price}
          <Button size="sm" variant="soft" onClick={onChoose} aria-label={`${action}: ${name}`} iconRight={<ArrowRight className="h-4 w-4" />}>
            {action}
          </Button>
        </div>
      </div>
    </article>
  )
}

/** Fila de fotos reales de la categoría. Si no hay fotos, no se muestra nada. */
function Showcase({ photos, kind }: { photos: PhotoSlot[]; kind: PhotoKind }) {
  if (photos.length < 2) return null
  return (
    <ul className="mb-4 grid grid-cols-2 gap-3 sm:gap-4">
      {photos.map((p) => (
        <li key={p.src ?? p.alt} className="polaroid p-1.5 sm:p-2">
          <div className="aspect-[4/3] overflow-hidden bg-blush-200">
            <Photo slot={p} kind={kind} />
          </div>
        </li>
      ))}
    </ul>
  )
}

function braidPrice(option: BraidOption) {
  if (option.billing === 'flat') {
    return <PriceTag amount={formatARS(option.price)} suffix="en total" />
  }
  return <PriceTag prefix={option.priceFrom ? 'desde' : undefined} amount={formatARS(option.price)} suffix="c/u" />
}

export function Services() {
  const { startBooking } = useBooking()
  const choose = (preset: Preset) => () => startBooking(preset)

  return (
    <section id="servicios" aria-labelledby="servicios-titulo" className="relative py-12 sm:py-20">
      <Container>
        <SectionHeading
          id="servicios-titulo"
          title="Servicios"
          subtitle="Elegí el servicio que querés y armá tu solicitud de turno."
        />

        {/* ---------- Uñas ---------- */}
        <div id="servicios-unas" className="mt-8">
          <div className="mb-4 flex items-center gap-2 text-wine-700">
            <NailPolishIcon className="h-7 w-7" />
            <ScriptSubheading>Uñas</ScriptSubheading>
          </div>
          <Showcase photos={nailsShowcase} kind="nails" />
          <div className="grid gap-3.5 md:grid-cols-2">
            {nailServices.map((s) => (
              <ServiceCard
                key={s.id}
                name={s.name}
                description={s.description}
                conditions={s.conditions}
                photoId={s.id}
                kind="nails"
                price={<PriceTag amount={formatARS(s.price)} />}
                onChoose={choose({ kind: 'nail', id: s.id })}
                action="Elegir"
              />
            ))}
          </div>
          <div className="mt-4 rounded-3xl bg-blush-200/70 p-4 sm:p-5">
            <p className="flex items-center gap-2 text-[0.95rem] font-extrabold text-wine-800">
              <BookOpen className="h-5 w-5 text-wine-500" strokeWidth={1.8} aria-hidden="true" />
              ¿Qué significa cada servicio?
            </p>
            <dl className="mt-3 grid gap-3 md:grid-cols-3">
              {nailGlossary.map((g) => (
                <div key={g.id} className="rounded-2xl bg-cream p-3.5">
                  <dt className="font-script text-2xl leading-none text-wine-700">{g.name}</dt>
                  <dd className="mt-1.5 text-[0.93rem] leading-snug text-ink-soft">{g.text}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="mt-3.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full border-2 border-dashed border-blush-400 bg-cream px-5 py-3 text-center font-bold text-wine-800">
            <Sparkle className="h-4 w-4 text-wine-400" />
            <span>{nailAddon.name}</span>
            <PriceTag amount={`+${formatARS(nailAddon.price)}`} />
            <span className="text-sm font-semibold text-ink-soft">{nailAddon.unitLabel}</span>
          </p>
        </div>

        {/* ---------- Trenzas ---------- */}
        <div id="servicios-trenzas" className="mt-12">
          <div className="mb-4 flex items-center gap-2 text-wine-700">
            <BraidIcon className="h-7 w-7" />
            <ScriptSubheading>Trenzas</ScriptSubheading>
          </div>
          <Showcase photos={braidsShowcase} kind="braids" />
          <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {braidOptions.map((o) => (
              <ServiceCard
                key={o.id}
                name={o.name}
                description={o.description}
                photoId={o.id}
                kind="braids"
                price={braidPrice(o)}
                onChoose={choose({ kind: 'braid', id: o.id })}
                action="Elegir"
              />
            ))}
          </div>

          <div className="mt-4 rounded-3xl bg-blush-200/70 p-4 sm:p-5">
            <p className="text-[0.95rem] font-extrabold text-wine-800">Tipos de trenza</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {braidStyles.map((s) => (
                <li key={s.id} className="rounded-full border border-wine-400/50 bg-cream px-3.5 py-1 text-[0.93rem] font-bold text-wine-800">
                  {s.name}
                </li>
              ))}
              <li className="rounded-full border border-wine-400/50 bg-cream px-3.5 py-1 text-[0.93rem] font-bold text-wine-800">
                Con bucles
              </li>
            </ul>
            <ul className="mt-3.5 space-y-1.5 text-[0.93rem] text-ink-soft">
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-wine-500" /> {braidNotes.estimate}
              </li>
              <li className="flex items-start gap-2">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-wine-500" /> {braidNotes.hair} {braidNotes.materials}
              </li>
            </ul>
          </div>
        </div>

        {/* ---------- Promos ---------- */}
        <div id="servicios-promos" className="mt-12">
          <ScriptSubheading>Combos especiales</ScriptSubheading>
          <p className="mt-1 text-ink-soft">Uñas + trenzas a precio especial. Incluyen hasta 4 trenzas.</p>
          <div className="mt-4 grid gap-3.5 md:grid-cols-3">
            {promos.map((p) => (
              <article
                key={p.id}
                className="relative rounded-3xl border-2 border-dashed border-wine-400/60 bg-blush-200/80 px-5 pb-5 pt-8 text-center"
              >
                <Bow className="absolute left-1/2 top-0 h-9 w-14 -translate-x-1/2 -translate-y-1/2 text-wine-700 drop-shadow-sm" />
                <h4 className="text-xl font-extrabold leading-tight text-wine-800">{p.name}</h4>
                <p className="mt-1 text-[0.93rem] text-ink-soft">
                  {getNailService(p.nailServiceId)?.name} + hasta {p.maxBraids} trenzas
                </p>
                <p className="mt-2 text-4xl font-extrabold leading-none tabular-nums text-wine-700">
                  <span className="mr-0.5 align-top text-xl font-bold">$</span>
                  {formatNumberAR(p.price)}
                </p>
                <Button
                  size="md"
                  className="mt-4"
                  full
                  onClick={choose({ kind: 'promo', id: p.id })}
                  aria-label={`Elegir promo ${p.name}`}
                  iconRight={<ArrowRight className="h-4 w-4" />}
                >
                  Elegir promo
                </Button>
              </article>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
