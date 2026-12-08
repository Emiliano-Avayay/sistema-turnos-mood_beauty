import { ArrowLeft, Check, MessageCircleHeart } from 'lucide-react'
import { useId } from 'react'
import { business, policies } from '../config/business'
import { isWhatsAppConfigured } from '../lib/whatsapp'
import { useBooking } from './context'
import { FieldError, InfoNote } from './controls'
import { OrderSummary } from './OrderSummary'

export function StepReview() {
  const { state, dispatch } = useBooking()
  const policyId = useId()
  const accepted = state.acceptedPolicies

  return (
    <div className="space-y-5">
      <div className="lg:hidden">
        <OrderSummary />
      </div>

      <p className="text-ink-soft">
        Revisá que todo esté bien. Al tocar el botón se abre WhatsApp con tu solicitud ya escrita para {business.owner}.{' '}
        <button
          type="button"
          onClick={() => dispatch({ type: 'goTo', step: 3 })}
          className="inline-flex min-h-8 items-center gap-1 rounded-full font-bold text-wine-700 underline decoration-wine-400/60 underline-offset-4 hover:text-wine-900"
        >
          <ArrowLeft className="h-4 w-4" /> Volver a editar
        </button>
      </p>

      <section aria-labelledby={`${policyId}-title`} className="rounded-3xl bg-blush-100 p-4 ring-1 ring-blush-300">
        <h4 id={`${policyId}-title`} className="font-script text-3xl leading-none text-wine-700">
          Antes de enviar
        </h4>
        <ul className="mt-3 space-y-2 text-[0.93rem] leading-snug text-ink">
          {policies.map((p) => (
            <li key={p.id} className="flex gap-2.5">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-wine-500" strokeWidth={3} />
              <span>
                <strong className="text-wine-800">{p.title}:</strong> {p.text}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div>
        <label
          className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-3.5 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-wine-500/40 ${
            state.errors.policies ? 'border-cherry bg-white' : accepted ? 'border-wine-700 bg-white' : 'border-blush-300 bg-cream'
          }`}
        >
          <input
            type="checkbox"
            checked={accepted}
            onChange={(e) => dispatch({ type: 'setAccepted', value: e.target.checked })}
            aria-invalid={state.errors.policies ? true : undefined}
            aria-describedby={state.errors.policies ? 'policies-error' : undefined}
            className="peer sr-only"
          />
          <span
            aria-hidden="true"
            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition ${
              accepted ? 'border-wine-700 bg-wine-700 text-white' : 'border-wine-500 bg-white text-transparent'
            }`}
          >
            <Check className="h-4 w-4" strokeWidth={3.5} />
          </span>
          <span className="font-bold leading-snug text-wine-900">
            Leí y acepto las políticas de reserva. Entiendo que esto es una solicitud y que {business.owner} debe confirmarla.
          </span>
        </label>
        <FieldError id="policies-error" message={state.errors.policies} />
      </div>

      {state.requested ? (
        <div role="status" className="flex items-start gap-3 rounded-2xl bg-wine-700 p-4 text-white">
          <MessageCircleHeart className="mt-0.5 h-6 w-6 shrink-0" />
          <p className="leading-snug">
            <strong>Se abrió WhatsApp con tu solicitud.</strong> Enviá el mensaje para que {business.owner} lo reciba. El turno
            queda sujeto a su confirmación.
          </p>
        </div>
      ) : null}

      {import.meta.env.DEV && !isWhatsAppConfigured() ? (
        <InfoNote tone="warn">
          <strong>Solo visible en desarrollo:</strong> falta el número de WhatsApp en <code>src/config/business.ts</code>. El
          enlace abre WhatsApp sin destinatario hasta que se complete.
        </InfoNote>
      ) : null}
    </div>
  )
}
