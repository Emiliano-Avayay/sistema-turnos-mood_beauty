import { ArrowLeft, ArrowRight, Info } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { business } from '../config/business'
import { Bow, Cherries, Sparkle, WhatsAppIcon } from '../components/decor'
import { Button } from '../components/ui/Button'
import { Container, SectionHeading } from '../components/ui/Layout'
import { describeSchedule } from '../lib/dates'
import { formatARS } from '../lib/format'
import { firstInvalidStep, validateRequest, validateStep, type StepId } from '../lib/validation'
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../lib/whatsapp'
import { BOOKING_SECTION_ID, useBooking } from './context'
import { OrderSummary } from './OrderSummary'
import { StepDetails } from './StepDetails'
import { StepReview } from './StepReview'
import { StepSchedule } from './StepSchedule'
import { StepServices } from './StepServices'

const STEPS: { id: StepId; short: string; title: string }[] = [
  { id: 1, short: 'Servicio', title: 'Elegí tu servicio' },
  { id: 2, short: 'Fecha', title: 'Fecha y horario preferidos' },
  { id: 3, short: 'Tus datos', title: 'Tus datos' },
  { id: 4, short: 'Revisar', title: 'Revisá y solicitá tu turno' },
]

function Stepper({ current, onJump }: { current: StepId; onJump: (step: StepId) => void }) {
  return (
    <nav aria-label="Pasos de la solicitud" className="mb-5">
      <p className="mb-2 flex items-baseline justify-between text-sm font-bold text-ink-soft md:hidden">
        <span>
          Paso {current} de {STEPS.length}
        </span>
        <span className="text-wine-700">{STEPS[current - 1].short}</span>
      </p>
      <ol className="grid grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const done = s.id < current
          const active = s.id === current
          return (
            <li key={s.id}>
              <button
                type="button"
                disabled={!done}
                onClick={() => onJump(s.id)}
                aria-current={active ? 'step' : undefined}
                aria-label={`Paso ${s.id}: ${s.short}${done ? ' (completado, volver)' : ''}`}
                className="group w-full text-left disabled:cursor-default"
              >
                <span
                  className={`block h-2 rounded-full transition-colors duration-300 ${
                    active ? 'bg-wine-700' : done ? 'bg-wine-400 group-hover:bg-wine-500' : 'bg-blush-300'
                  }`}
                />
                <span
                  className={`mt-1.5 hidden text-sm font-bold md:block ${active ? 'text-wine-700' : done ? 'text-wine-500' : 'text-ink-soft/70'}`}
                >
                  {s.id}. {s.short}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export function BookingSection() {
  const { state, dispatch, price, now } = useBooking()
  const cardRef = useRef<HTMLDivElement>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef(state.step)
  const { step } = state

  const allErrors = useMemo(() => validateRequest(state, now), [state, now])
  const isValid = Object.keys(allErrors).length === 0

  // Al cambiar de paso: foco en el título del paso y vista al inicio de la tarjeta.
  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    stepHeadingRef.current?.focus({ preventScroll: true })
    const top = cardRef.current?.getBoundingClientRect().top ?? 0
    if (top < 60 || top > 260) cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [step])

  const scrollToFirstError = () => {
    window.requestAnimationFrame(() => {
      cardRef.current
        ?.querySelector('[role="alert"]')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    })
  }

  const goNext = () => {
    const errors = validateStep(step, state, now)
    if (Object.keys(errors).length > 0) {
      dispatch({ type: 'setErrors', errors })
      scrollToFirstError()
      return
    }
    dispatch({ type: 'setErrors', errors: {} })
    dispatch({ type: 'goTo', step: Math.min(4, step + 1) as StepId })
  }

  const whatsappUrl = useMemo(() => {
    if (!isValid || !state.payment) return '#'
    return buildWhatsAppUrl(
      business.whatsapp.number,
      buildWhatsAppMessage({
        name: state.name,
        selection: state.selection,
        price,
        date: state.date,
        time: state.time,
        otherTime: state.otherTime,
        payment: state.payment,
        notes: state.notes,
      }),
    )
  }, [isValid, state, price])

  const sendRequest = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isValid) {
      event.preventDefault()
      dispatch({ type: 'setErrors', errors: allErrors })
      const bad = firstInvalidStep(allErrors)
      if (bad && bad !== step) dispatch({ type: 'goTo', step: bad })
      scrollToFirstError()
      return
    }
    dispatch({ type: 'markRequested' })
  }

  const currentTitle = STEPS[step - 1].title
  const totalLabel = price.estimated ? 'Total estimado' : 'Total'
  const errorCount = Object.keys(state.errors).length

  return (
    <section
      id={BOOKING_SECTION_ID}
      aria-labelledby="reservar-titulo"
      className="relative overflow-x-clip bg-blush-200/70 py-14 sm:py-20"
    >
      {/* Decoración de fondo (no interactiva) */}
      <Cherries className="pointer-events-none absolute -right-3 top-6 h-24 w-24 rotate-12 opacity-90 sm:right-10 sm:h-32 sm:w-32" />
      <Bow className="pointer-events-none absolute -left-6 top-32 hidden h-16 w-24 -rotate-12 text-wine-500/25 sm:block" />

      <Container>
        <SectionHeading
          id="reservar-titulo"
          focusable
          title="Reservar turno"
          subtitle={
            <>
              Armá tu solicitud en pocos pasos y envíala por WhatsApp. {business.owner} la revisa y te confirma la
              disponibilidad.
            </>
          }
        />

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:items-start">
          <div ref={cardRef} className="paper relative min-w-0 rounded-[2rem] p-4 sm:p-7">
            <Stepper current={step} onJump={(s) => dispatch({ type: 'goTo', step: s })} />

            <h3
              ref={stepHeadingRef}
              tabIndex={-1}
              className="font-script mb-4 flex items-center gap-2 pb-0.5 text-[2.1rem] leading-[1.15] text-wine-700 outline-none sm:text-4xl"
            >
              {currentTitle}
              <Sparkle className="h-3.5 w-3.5 animate-twinkle text-wine-400" />
            </h3>

            {errorCount > 0 ? (
              <p className="sr-only" role="status">
                Hay {errorCount} {errorCount === 1 ? 'dato' : 'datos'} para revisar.
              </p>
            ) : null}

            {step > 1 && step < 4 ? (
              <details className="group mb-4 rounded-2xl bg-blush-100 ring-1 ring-blush-300 lg:hidden">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-[0.95rem] font-bold text-wine-800 [&::-webkit-details-marker]:hidden">
                  <span>Ver tu pedido</span>
                  <span className="tabular-nums text-wine-700">
                    {price.hasServices ? `${totalLabel} ${formatARS(price.total)}` : '—'}
                  </span>
                </summary>
                <div className="px-2 pb-2">
                  <OrderSummary />
                </div>
              </details>
            ) : null}

            {step === 1 ? <StepServices /> : null}
            {step === 2 ? <StepSchedule /> : null}
            {step === 3 ? <StepDetails /> : null}
            {step === 4 ? <StepReview /> : null}

            {/* Barra de acciones (pegajosa en móviles) */}
            <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-7 rounded-b-[2rem] border-t border-blush-300 bg-cream px-4 py-3 sm:-mx-7 sm:-mb-7 sm:px-7">
              <div className="flex items-center gap-3">
                {step > 1 && step < 4 ? (
                  <button
                    type="button"
                    onClick={() => dispatch({ type: 'goTo', step: (step - 1) as StepId })}
                    aria-label="Volver al paso anterior"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-wine-700/60 text-wine-700 transition hover:bg-blush-200 active:scale-95"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                ) : null}

                {price.hasServices && step < 4 ? (
                  <p className="min-w-0 flex-1 leading-tight lg:hidden">
                    <span className="block text-xs font-semibold text-ink-soft">{totalLabel}</span>
                    <span className="block text-xl font-extrabold tabular-nums text-wine-700" data-testid="bar-total">
                      {formatARS(price.total)}
                    </span>
                  </p>
                ) : step < 4 ? (
                  <span className="flex-1" />
                ) : null}

                {step < 4 ? (
                  <Button onClick={goNext} iconRight={<ArrowRight className="h-5 w-5" />} className="shrink-0">
                    Continuar
                  </Button>
                ) : (
                  <Button
                    href={whatsappUrl}
                    target={isValid ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    onClick={sendRequest}
                    size="lg"
                    iconLeft={<WhatsAppIcon className="h-6 w-6 shrink-0" />}
                    className="min-w-0 flex-1 !whitespace-normal text-center leading-tight"
                    data-testid="whatsapp-cta"
                  >
                    Solicitar turno por WhatsApp
                  </Button>
                )}
              </div>
              {step === 4 ? (
                <p className="mt-2 flex items-start gap-1.5 text-xs leading-snug text-ink-soft">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Se abre WhatsApp con el mensaje listo. {business.owner} te confirma si hay lugar: hasta entonces el turno no
                  está confirmado.
                </p>
              ) : null}
            </div>
          </div>

          <aside className="hidden lg:sticky lg:top-24 lg:block" aria-label="Resumen de tu pedido">
            <OrderSummary />
            <p className="mt-3 px-1 text-sm text-ink-soft">
              Atención de lunes a sábado. {describeSchedule()} La disponibilidad cambia semanalmente.
            </p>
          </aside>
        </div>
      </Container>
    </section>
  )
}
