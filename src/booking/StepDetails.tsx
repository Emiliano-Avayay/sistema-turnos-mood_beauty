import { Banknote, Camera, Droplets, Landmark } from 'lucide-react'
import { useId } from 'react'
import { bookingRules, braidNotes, paymentMethods } from '../config/business'
import { useBooking } from './context'
import { Field, FieldError, InfoNote, OptionCard } from './controls'
import { inputClass } from './styles'
import { needsReferencePhoto } from '../lib/pricing'
import { validateName } from '../lib/validation'

const paymentIcons = {
  efectivo: <Banknote className="h-6 w-6" strokeWidth={1.6} />,
  transferencia: <Landmark className="h-6 w-6" strokeWidth={1.6} />,
}

export function StepDetails() {
  const { state, dispatch } = useBooking()
  const nameId = useId()
  const notesId = useId()
  const paymentName = useId()
  const hasBraids = state.selection.braidMode !== null
  const nameError = state.errors.name
  const notesLength = state.notes.length

  return (
    <div className="space-y-5">
      <Field id={nameId} label="Nombre y apellido" error={nameError}>
        <input
          id={nameId}
          type="text"
          name="name"
          autoComplete="name"
          autoCapitalize="words"
          enterKeyHint="next"
          maxLength={80}
          placeholder="Ej.: Camila Pérez"
          value={state.name}
          aria-required="true"
          aria-invalid={nameError ? true : undefined}
          aria-describedby={nameError ? `${nameId}-error` : undefined}
          onChange={(e) => dispatch({ type: 'setName', value: e.target.value })}
          onBlur={() => {
            const err = state.name ? validateName(state.name) : null
            if (err) dispatch({ type: 'setErrors', errors: { ...state.errors, name: err } })
          }}
          className={inputClass(Boolean(nameError))}
        />
      </Field>

      <fieldset>
        <legend className="mb-2 text-[0.95rem] font-bold text-wine-800">Método de pago</legend>
        <div className="grid grid-cols-2 gap-2.5">
          {paymentMethods.map((m) => (
            <OptionCard
              key={m.id}
              name={paymentName}
              checked={state.payment === m.id}
              onChange={() => dispatch({ type: 'setPayment', value: m.id })}
            >
              <span className="flex flex-col items-center gap-1 py-0.5 text-center font-extrabold text-wine-800">
                <span className="text-wine-500">{paymentIcons[m.id]}</span>
                {m.name}
              </span>
            </OptionCard>
          ))}
        </div>
        <FieldError id="payment-error" message={state.errors.payment} />
        <p className="mt-1.5 text-sm text-ink-soft">El pago se coordina con Magalí; no se paga desde esta página.</p>
      </fieldset>

      <Field
        id={notesId}
        label="Observaciones (opcional)"
        hint="Contanos lo que quieras: largo de uñas, colores, alergias, etc."
        error={state.errors.notes}
      >
        <textarea
          id={notesId}
          name="notes"
          rows={4}
          maxLength={bookingRules.maxNotesLength}
          value={state.notes}
          aria-invalid={state.errors.notes ? true : undefined}
          aria-describedby={`${notesId}-hint`}
          onChange={(e) => dispatch({ type: 'setNotes', value: e.target.value })}
          className={`${inputClass(Boolean(state.errors.notes))} h-auto resize-y py-3 leading-snug`}
        />
        <p className="mt-1 text-right text-xs tabular-nums text-ink-soft" aria-hidden="true">
          {notesLength}/{bookingRules.maxNotesLength}
        </p>
      </Field>

      <div className="space-y-2">
        {needsReferencePhoto(state.selection) ? (
          <InfoNote icon={<Camera className="h-4 w-4" />}>
            <strong className="text-wine-800">Foto de referencia:</strong> después de enviar la solicitud, mandale a Magalí por
            WhatsApp la foto del diseño que querés. No se adjunta desde esta página.
          </InfoNote>
        ) : null}
        {hasBraids ? (
          <InfoNote icon={<Droplets className="h-4 w-4" />}>
            {braidNotes.hair} {braidNotes.materials}
          </InfoNote>
        ) : null}
      </div>
    </div>
  )
}
