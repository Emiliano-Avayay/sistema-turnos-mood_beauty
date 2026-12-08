import { CalendarCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button } from '../ui/Button'

/** CTA flotante para móviles: aparece al salir del hero y se oculta dentro del configurador. */
export function FloatingCta() {
  const [heroVisible, setHeroVisible] = useState(true)
  const [bookingVisible, setBookingVisible] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('hero-cta')
    const booking = document.getElementById('reservar')
    if (!hero || !booking || !('IntersectionObserver' in window)) return
    const heroObs = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0 })
    const bookingObs = new IntersectionObserver(([e]) => setBookingVisible(e.isIntersecting), { threshold: 0.05 })
    heroObs.observe(hero)
    bookingObs.observe(booking)
    return () => {
      heroObs.disconnect()
      bookingObs.disconnect()
    }
  }, [])

  const show = !heroVisible && !bookingVisible

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] transition duration-300 lg:hidden ${
        show ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
      aria-hidden={!show}
    >
      <Button
        href="#reservar"
        size="lg"
        tabIndex={show ? 0 : -1}
        className="pointer-events-auto w-full max-w-sm"
        iconLeft={<CalendarCheck className="h-5 w-5" />}
      >
        Reservar turno
      </Button>
    </div>
  )
}
