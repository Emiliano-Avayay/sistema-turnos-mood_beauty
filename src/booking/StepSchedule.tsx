import { ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { bookingRules } from '../config/business'
import {
  MONTH_NAMES,
  formatDateLong,
  formatDateLongCap,
  formatTimePreference,
  OTHER_TIME,
  slotsFor,
  getDateWindow,
  getMonthCells,
  isDateSelectable,
  isSlotAvailable,
  parseDateString,
  toDateString,
  businessToday,
} from '../lib/dates'
import { useBooking } from './context'
import { ChoiceChip, Field, FieldError, InfoNote } from './controls'
import { inputClass } from './styles'

const WEEK_HEAD = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']

function monthIndex(y: number, m: number) {
  return y * 12 + (m - 1)
}

function Calendar() {
  const { state, dispatch, now } = useBooking()
  const window_ = useMemo(() => getDateWindow(now), [now])
  const today = toDateString(businessToday(now))
  const minP = parseDateString(window_.min)!
  const maxP = parseDateString(window_.max)!
  const selectedP = parseDateString(state.date)

  const [view, setView] = useState(() => ({ y: (selectedP ?? minP).y, m: (selectedP ?? minP).m }))
  const weeks = useMemo(() => {
    const cells = getMonthCells(view.y, view.m)
    return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7))
  }, [view])

  const canPrev = monthIndex(view.y, view.m) > monthIndex(minP.y, minP.m)
  const canNext = monthIndex(view.y, view.m) < monthIndex(maxP.y, maxP.m)

  const shift = (delta: number) => {
    const idx = monthIndex(view.y, view.m) + delta
    setView({ y: Math.floor(idx / 12), m: (idx % 12) + 1 })
  }

  const navBtn =
    'grid h-11 w-11 place-items-center rounded-full border-2 border-blush-300 text-wine-700 transition hover:bg-blush-200 disabled:border-blush-300/50 disabled:text-wine-700/30 disabled:hover:bg-transparent'

  return (
    <div className="rounded-3xl bg-white p-3 ring-1 ring-blush-300 sm:p-4">
      <div className="mb-2 flex items-center justify-between">
        <button type="button" className={navBtn} onClick={() => shift(-1)} disabled={!canPrev} aria-label="Mes anterior">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="font-script text-3xl capitalize leading-none text-wine-700" aria-live="polite">
          {MONTH_NAMES[view.m - 1]} {view.y}
        </p>
        <button type="button" className={navBtn} onClick={() => shift(1)} disabled={!canNext} aria-label="Mes siguiente">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <table className="w-full table-fixed border-separate border-spacing-y-1" aria-label={`Fechas de ${MONTH_NAMES[view.m - 1]} ${view.y}`}>
        <thead>
          <tr className="text-center text-xs font-bold uppercase tracking-wide text-ink-soft">
            {WEEK_HEAD.map((d) => (
              <th key={d} scope="col" className="pb-1 font-bold">
                {d}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {week.map((date, i) => {
                if (!date) return <td key={`blank-${w}-${i}`} />
                const p = parseDateString(date)!
                const selectable = isDateSelectable(date, now)
                const selected = state.date === date
                return (
                  <td key={date} className="text-center">
                    <button
                      type="button"
                      disabled={!selectable}
                      aria-pressed={selected}
                      aria-label={`${formatDateLong(date)}${selectable ? '' : ' (no disponible para solicitar)'}`}
                      onClick={() => dispatch({ type: 'setDate', date, now })}
                      className={`relative mx-auto grid h-11 w-11 place-items-center rounded-full text-[0.98rem] font-bold tabular-nums transition duration-150 ${
                        selected
                          ? 'bg-wine-700 text-white shadow-soft'
                          : selectable
                            ? 'text-wine-800 hover:bg-blush-200'
                            : 'cursor-not-allowed text-ink-soft/40'
                      } ${date === today && !selected ? 'ring-2 ring-wine-400/60' : ''}`}
                    >
                      {p.d}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function StepSchedule() {
  const { state, dispatch, now } = useBooking()
  const timeName = useId()
  const otherId = useId()
  const hasDate = Boolean(state.date)

  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-[0.95rem] font-extrabold text-wine-800" id="fecha-label">
          Fecha preferida
        </p>
        <Calendar />
        <FieldError id="date-error" message={state.errors.date} />
        <p className="mt-2 text-sm text-ink-soft">
          Atención de lunes a sábado. Podés solicitar con al menos {bookingRules.minLeadHours} horas de anticipación y hasta{' '}
          {bookingRules.maxAdvanceDays} días.
        </p>
      </div>

      <fieldset>
        <legend className="mb-2 flex items-center gap-1.5 text-[0.95rem] font-extrabold text-wine-800">
          <Clock className="h-4 w-4 text-wine-500" /> Horario preferido
        </legend>
        <div className="flex flex-wrap gap-2">
          {(hasDate ? slotsFor(state.date) : bookingRules.slots.weekdays).map((time) => (
            <ChoiceChip
              key={time}
              name={timeName}
              checked={state.time === time}
              disabled={!hasDate || !isSlotAvailable(state.date, time, now)}
              onChange={() => dispatch({ type: 'setTime', time })}
            >
              {time}
            </ChoiceChip>
          ))}
          <ChoiceChip
            name={timeName}
            checked={state.time === OTHER_TIME}
            disabled={!hasDate}
            onChange={() => dispatch({ type: 'setTime', time: OTHER_TIME })}
          >
            Otro horario
          </ChoiceChip>
        </div>
        {state.time === OTHER_TIME ? (
          <div className="mt-3">
            <Field id={otherId} label="¿Qué horario te vendría bien?" hint="Se envía en el mensaje y Magalí lo coordina con vos.">
              <input
                id={otherId}
                type="text"
                maxLength={60}
                enterKeyHint="done"
                placeholder="Ej.: después de las 20 hs, o a la mañana"
                value={state.otherTime}
                onChange={(e) => dispatch({ type: 'setOtherTime', value: e.target.value })}
                className={inputClass(Boolean(state.errors.time))}
              />
            </Field>
          </div>
        ) : null}
        {!hasDate ? <p className="mt-2 text-sm text-ink-soft">Elegí primero una fecha para ver los horarios.</p> : null}
        <FieldError id="time-error" message={state.errors.time} />
      </fieldset>

      {state.date && state.time ? (
        <p className="rounded-2xl bg-blush-200 px-4 py-3 font-bold text-wine-800" aria-live="polite">
          Tu preferencia: {formatDateLongCap(state.date)} · {formatTimePreference(state.time, state.otherTime)}
        </p>
      ) : null}

      <InfoNote tone="warn">
        <strong>Son preferencias, no horarios confirmados.</strong> La disponibilidad cambia semanalmente: Magalí revisa tu
        solicitud y te confirma por WhatsApp.
      </InfoNote>
    </div>
  )
}
