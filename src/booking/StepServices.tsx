import { Plus, Sparkles, X } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import {
  braidNotes,
  braidOptions,
  braidStyles,
  nailAddon,
  nailServices,
  promos,
} from '../config/business'
import type { BraidOption } from '../config/types'
import type { Category } from '../lib/validation'
import { BraidIcon, NailPolishIcon } from '../components/decor'
import { formatARS } from '../lib/format'
import { getBraidOption, getNailService, getPromoSuggestion } from '../lib/pricing'
import { useBooking } from './context'
import { ChoiceChip, FieldError, InfoNote, OptionCard, QuantityStepper } from './controls'

function braidPriceText(option: BraidOption): string {
  if (option.billing === 'flat') return `${formatARS(option.price)} en total`
  return `${option.priceFrom ? 'Desde ' : ''}${formatARS(option.price)} c/u`
}

const trenzasUnit = (n: number) => (n === 1 ? 'trenza' : 'trenzas')

function Legend({ children }: { children: ReactNode }) {
  return <legend className="mb-2 text-[0.95rem] font-extrabold text-wine-800">{children}</legend>
}

/* ---------- Uñas ---------- */
function NailsPanel() {
  const { state, dispatch } = useBooking()
  const { selection } = state
  const service = getNailService(selection.nailServiceId)
  const charmsDisabled = !service || !service.acceptsCharms
  const name = useId()

  return (
    <div className="space-y-4">
      <fieldset>
        <Legend>Servicio de uñas</Legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {nailServices.map((s) => (
            <OptionCard
              key={s.id}
              name={name}
              checked={selection.nailServiceId === s.id}
              onChange={() => dispatch({ type: 'selectNail', id: s.id })}
            >
              <span className="block pr-7 font-extrabold text-wine-800">{s.name}</span>
              <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{s.description}</span>
              <span className="mt-2 block text-lg font-extrabold tabular-nums text-wine-700">{formatARS(s.price)}</span>
            </OptionCard>
          ))}
        </div>
      </fieldset>

      <OptionCard
        type="checkbox"
        checked={selection.charms && !charmsDisabled}
        disabled={charmsDisabled}
        onChange={() => dispatch({ type: 'toggleCharms' })}
      >
        <span className="block pr-7 font-extrabold text-wine-800">
          Sumar {nailAddon.name.toLowerCase()} <span className="whitespace-nowrap text-wine-700">+{formatARS(nailAddon.price)}</span>
        </span>
        <span className="block text-sm text-ink-soft">
          {charmsDisabled && (service?.id === 'removal' || service?.id === 'service')
            ? 'No se puede sumar a este servicio.'
            : charmsDisabled
              ? 'Elegí primero un servicio de uñas.'
              : `Adicional ${nailAddon.unitLabel}.`}
        </span>
      </OptionCard>
    </div>
  )
}

/* ---------- Trenzas ---------- */
function StyleChips() {
  const { state, dispatch } = useBooking()
  const name = useId()
  const current = state.selection.braidStyleId
  return (
    <fieldset>
      <Legend>
        Tipo de trenza <span className="font-semibold text-ink-soft">(opcional)</span>
      </Legend>
      <div className="flex flex-wrap gap-2">
        <ChoiceChip name={name} checked={current === null} onChange={() => dispatch({ type: 'setBraidStyle', id: null })}>
          A definir
        </ChoiceChip>
        {braidStyles.map((s) => (
          <ChoiceChip
            key={s.id}
            name={name}
            checked={current === s.id}
            onChange={() => dispatch({ type: 'setBraidStyle', id: s.id })}
          >
            {s.name}
          </ChoiceChip>
        ))}
      </div>
    </fieldset>
  )
}

function BraidNotes() {
  return (
    <ul className="space-y-2">
      <li>
        <InfoNote>{braidNotes.estimate}</InfoNote>
      </li>
      <li>
        <InfoNote>
          {braidNotes.hair} {braidNotes.materials}
        </InfoNote>
      </li>
    </ul>
  )
}

function BraidsPanel() {
  const { state, dispatch } = useBooking()
  const { selection } = state
  const option = getBraidOption(selection.braidMode)
  const name = useId()

  return (
    <div className="space-y-4">
      <fieldset>
        <Legend>Opción de trenzas</Legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {braidOptions.map((o) => (
            <OptionCard
              key={o.id}
              name={name}
              checked={selection.braidMode === o.id}
              onChange={() => dispatch({ type: 'selectBraidMode', mode: o.id })}
            >
              <span className="block pr-7 font-extrabold leading-snug text-wine-800">{o.name}</span>
              <span className="mt-0.5 block text-sm leading-snug text-ink-soft">{o.description}</span>
              <span className="mt-2 block font-extrabold tabular-nums text-wine-700">{braidPriceText(o)}</span>
            </OptionCard>
          ))}
        </div>
      </fieldset>

      {option?.id === 'individual' ? (
        <div className="rounded-2xl bg-blush-100 p-4 ring-1 ring-blush-300">
          <p className="mb-2 text-[0.95rem] font-extrabold text-wine-800">¿Cuántas trenzas?</p>
          <QuantityStepper
            label="Cantidad de trenzas"
            value={selection.braidQuantity}
            min={option.quantity?.min ?? 1}
            max={option.quantity?.max ?? 30}
            unit={trenzasUnit}
            onChange={(quantity) => dispatch({ type: 'setBraidQuantity', quantity })}
          />
        </div>
      ) : null}
      {option?.id === 'pair' ? (
        <p className="rounded-2xl bg-blush-100 px-4 py-3 text-[0.95rem] text-ink-soft ring-1 ring-blush-300">
          <strong className="text-wine-800">2 trenzas</strong> × {formatARS(option.price)} = {formatARS(option.price * 2)}
        </p>
      ) : null}

      {option && option.id !== 'loops' ? <StyleChips /> : null}
      {option ? <BraidNotes /> : null}
    </div>
  )
}

/* ---------- Promos ---------- */
function PromoPanel() {
  const { state, dispatch } = useBooking()
  const { selection } = state
  const name = useId()
  const chosen = promos.find((p) => p.nailServiceId === selection.nailServiceId)

  return (
    <div className="space-y-4">
      <fieldset>
        <Legend>Elegí tu promo</Legend>
        <div className="grid gap-2.5 sm:grid-cols-3">
          {promos.map((p) => (
            <OptionCard
              key={p.id}
              name={name}
              checked={chosen?.id === p.id}
              onChange={() => dispatch({ type: 'selectPromo', id: p.id })}
            >
              <span className="block pr-7 font-extrabold leading-snug text-wine-800">{p.name}</span>
              <span className="mt-0.5 block text-sm leading-snug text-ink-soft">
                {getNailService(p.nailServiceId)?.name} + hasta {p.maxBraids} trenzas
              </span>
              <span className="mt-2 block text-lg font-extrabold tabular-nums text-wine-700">{formatARS(p.price)}</span>
            </OptionCard>
          ))}
        </div>
      </fieldset>

      {chosen ? (
        <>
          <div className="rounded-2xl bg-blush-100 p-4 ring-1 ring-blush-300">
            <p className="mb-2 text-[0.95rem] font-extrabold text-wine-800">
              ¿Cuántas trenzas? <span className="font-semibold text-ink-soft">(hasta {chosen.maxBraids}, mismo precio)</span>
            </p>
            <QuantityStepper
              label="Cantidad de trenzas de la promoción"
              value={Math.min(selection.braidQuantity, chosen.maxBraids)}
              min={1}
              max={chosen.maxBraids}
              unit={trenzasUnit}
              onChange={(quantity) => dispatch({ type: 'setBraidQuantity', quantity })}
            />
          </div>
          <StyleChips />
          <NailsCharmsOnly />
          <BraidNotes />
        </>
      ) : null}
    </div>
  )
}

function NailsCharmsOnly() {
  const { state, dispatch } = useBooking()
  return (
    <OptionCard type="checkbox" checked={state.selection.charms} onChange={() => dispatch({ type: 'toggleCharms' })}>
      <span className="block pr-7 font-extrabold text-wine-800">
        Sumar {nailAddon.name.toLowerCase()} <span className="whitespace-nowrap text-wine-700">+{formatARS(nailAddon.price)}</span>
      </span>
      <span className="block text-sm text-ink-soft">Adicional {nailAddon.unitLabel}. No está incluido en la promo.</span>
    </OptionCard>
  )
}

/* ---------- Sugerencia / promo aplicada ---------- */
function PromoBanner() {
  const { state, dispatch, price } = useBooking()
  if (state.category === 'promo') return null
  const suggestion = getPromoSuggestion(state.selection)

  if (price.promo) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-wine-700 px-4 py-3 text-white">
        <p className="flex items-center gap-2 text-[0.95rem] font-bold">
          <Sparkles className="h-4 w-4" /> Promo aplicada: {price.promo.name} · {formatARS(price.promo.price)}
        </p>
        <button
          type="button"
          onClick={() => dispatch({ type: 'setUsePromo', value: false })}
          className="rounded-full border border-white/60 px-3 py-1 text-sm font-bold transition hover:bg-white/15"
        >
          Quitar promo
        </button>
      </div>
    )
  }
  if (!suggestion) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-wine-500/60 bg-blush-200 px-4 py-3">
      <p className="text-[0.95rem] text-wine-900">
        <strong className="font-extrabold">¡Hay una promo para tu combinación!</strong> {suggestion.promo.name} a{' '}
        {formatARS(suggestion.promo.price)}: ahorrás {formatARS(suggestion.savings)}.
      </p>
      <button
        type="button"
        onClick={() => dispatch({ type: 'setUsePromo', value: true })}
        className="min-h-10 rounded-full bg-wine-700 px-4 text-sm font-bold text-white transition hover:bg-wine-600"
      >
        Aplicar promo
      </button>
    </div>
  )
}

/* ---------- Paso 1 ---------- */
const categories: { id: Category; label: string; hint: string; icon: ReactNode }[] = [
  { id: 'nails', label: 'Uñas', hint: 'Semi, kapping, soft gel', icon: <NailPolishIcon className="h-7 w-7" /> },
  { id: 'braids', label: 'Trenzas', hint: 'Desde $2.000 c/u', icon: <BraidIcon className="h-7 w-7" /> },
  { id: 'promo', label: 'Promos', hint: 'Uñas + trenzas', icon: <Sparkles className="h-7 w-7" strokeWidth={1.6} /> },
]

export function StepServices() {
  const { state, dispatch } = useBooking()
  const name = useId()
  const { category, extraOpen } = state

  const extra = category === 'nails' ? 'braids' : category === 'braids' ? 'nails' : null

  return (
    <div className="space-y-5">
      <fieldset>
        <Legend>¿Qué te querés hacer?</Legend>
        <div className="grid grid-cols-3 gap-2">
          {categories.map((c) => (
            <OptionCard
              key={c.id}
              name={name}
              checked={category === c.id}
              onChange={() => dispatch({ type: 'selectCategory', category: c.id })}
              className="!p-2.5 text-center"
            >
              <span className="mx-auto mb-1 mt-1 block w-fit text-wine-600">{c.icon}</span>
              <span className="block text-[0.95rem] font-extrabold text-wine-800">{c.label}</span>
              <span className="block text-[0.7rem] leading-tight text-ink-soft sm:text-xs">{c.hint}</span>
            </OptionCard>
          ))}
        </div>
        <FieldError id="services-error" message={state.errors.services} />
      </fieldset>

      {category === 'nails' ? <NailsPanel /> : null}
      {category === 'braids' ? <BraidsPanel /> : null}
      {category === 'promo' ? <PromoPanel /> : null}

      {extra ? (
        extraOpen ? (
          <section className="space-y-4 rounded-3xl border-2 border-dashed border-blush-400 p-4" aria-label={extra === 'braids' ? 'Trenzas adicionales' : 'Uñas adicionales'}>
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-script text-3xl leading-none text-wine-700">
                {extra === 'braids' ? 'Sumar trenzas' : 'Sumar uñas'}
              </h4>
              <button
                type="button"
                onClick={() => dispatch({ type: 'setExtraOpen', open: false })}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 text-sm font-bold text-wine-700 transition hover:bg-blush-200"
              >
                <X className="h-4 w-4" /> Quitar
              </button>
            </div>
            {extra === 'braids' ? <BraidsPanel /> : <NailsPanel />}
          </section>
        ) : (
          <button
            type="button"
            onClick={() => dispatch({ type: 'setExtraOpen', open: true })}
            className="flex min-h-14 w-full items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-blush-400 px-4 font-bold text-wine-700 transition hover:border-wine-500 hover:bg-blush-200"
          >
            <Plus className="h-5 w-5" />
            {extra === 'braids' ? 'Sumar trenzas a tu turno' : 'Sumar uñas a tu turno'}
          </button>
        )
      ) : null}

      <PromoBanner />
    </div>
  )
}
