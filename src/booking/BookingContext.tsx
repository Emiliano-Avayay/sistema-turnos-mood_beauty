import { useCallback, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react'
import { calculatePrice } from '../lib/pricing'
import { BOOKING_SECTION_ID, BookingContext } from './context'
import { bookingReducer, initialBookingState, type Preset } from './state'

export function BookingProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(bookingReducer, initialBookingState)
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(id)
  }, [])

  const price = useMemo(() => calculatePrice(state.selection), [state.selection])

  const startBooking = useCallback((preset: Preset) => {
    setNow(new Date())
    dispatch({ type: 'preset', preset })
    // Esperar al render para que el configurador ya muestre la selección.
    window.requestAnimationFrame(() => {
      document.getElementById(BOOKING_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      document.getElementById('reservar-titulo')?.focus({ preventScroll: true })
    })
  }, [])

  const value = useMemo(() => ({ state, dispatch, price, now, startBooking }), [state, price, now, startBooking])
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>
}
