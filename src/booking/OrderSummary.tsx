import { Sparkles } from 'lucide-react'
import { paymentMethods } from '../config/business'
import { formatDateLongCap, formatTimePreference } from '../lib/dates'
import { formatARS } from '../lib/format'
import { useBooking } from './context'

/** Resumen del pedido: mismas líneas que se usan para generar el mensaje de WhatsApp. */
export function OrderSummary({ showSchedule = true }: { showSchedule?: boolean }) {
  const { state, price } = useBooking()
  const payment = paymentMethods.find((p) => p.id === state.payment)

  return (
    <div className="paper rounded-3xl p-5">
      <h3 className="font-script flex items-center gap-2 text-4xl leading-none text-wine-700">Tu pedido</h3>

      {price.hasServices ? (
        <ul className="mt-4 divide-y divide-blush-300/80">
          {price.lines.map((line) => (
            <li key={line.id} className="flex items-start justify-between gap-4 py-2.5">
              <div>
                <p className="font-bold leading-snug text-wine-900">{line.label}</p>
                {line.detail ? <p className="text-sm leading-snug text-ink-soft">{line.detail}</p> : null}
              </div>
              <p className="shrink-0 font-bold tabular-nums text-wine-800">
                {formatARS(line.amount)}
                {line.estimated ? <span className="block text-right text-[0.7rem] font-semibold text-ink-soft">estimado</span> : null}
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-ink-soft">Todavía no elegiste servicios. Empezá por el paso 1.</p>
      )}

      {price.promo && price.savings > 0 ? (
        <p className="mt-1 flex items-center gap-1.5 rounded-xl bg-blush-200 px-3 py-2 text-sm font-bold text-wine-800">
          <Sparkles className="h-4 w-4 text-wine-600" /> Con la promo ahorrás {formatARS(price.savings)}
        </p>
      ) : null}

      {price.hasServices ? (
        <div className="mt-3 border-t-2 border-dotted border-wine-400/50 pt-3">
          <div className="flex items-baseline justify-between gap-3">
            <p className="font-extrabold text-wine-800">{price.estimated ? 'Total estimado' : 'Total'}</p>
            <p className="text-3xl font-extrabold tabular-nums text-wine-700" data-testid="order-total">
              {formatARS(price.total)}
            </p>
          </div>
          {price.estimated ? (
            <p className="mt-1 text-sm text-ink-soft">
              El precio de las trenzas puede variar según el tamaño y la cantidad. Magalí confirma el valor final.
            </p>
          ) : null}
        </div>
      ) : null}

      {showSchedule && (state.date || state.time || payment) ? (
        <dl className="mt-4 space-y-1.5 border-t border-blush-300 pt-3 text-[0.95rem]">
          {state.date ? (
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Fecha preferida</dt>
              <dd className="text-right font-bold text-wine-900">{formatDateLongCap(state.date)}</dd>
            </div>
          ) : null}
          {state.time ? (
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Horario preferido</dt>
              <dd className="font-bold text-wine-900">{formatTimePreference(state.time, state.otherTime)}</dd>
            </div>
          ) : null}
          {payment ? (
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Pago</dt>
              <dd className="font-bold text-wine-900">{payment.name}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
    </div>
  )
}
