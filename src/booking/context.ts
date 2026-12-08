import { createContext, useContext, type Dispatch } from 'react'
import type { PriceBreakdown } from '../lib/pricing'
import type { BookingAction, BookingState, Preset } from './state'

export interface BookingContextValue {
  state: BookingState
  dispatch: Dispatch<BookingAction>
  price: PriceBreakdown
  /** Hora actual (se refresca cada minuto) para calcular la disponibilidad de solicitud. */
  now: Date
  /** Precarga una selección desde otra sección y lleva a la clienta al configurador. */
  startBooking: (preset: Preset) => void
}

export const BookingContext = createContext<BookingContextValue | null>(null)

export const BOOKING_SECTION_ID = 'reservar'

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext)
  if (!ctx) throw new Error('useBooking debe usarse dentro de <BookingProvider>')
  return ctx
}
