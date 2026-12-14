import { Droplets, Gift, Layers, Megaphone } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { moodPoints } from '../config/business'
import { BraidIcon, Heart, NailPolishIcon, Sparkle } from '../components/decor'
import { Container, SectionHeading } from '../components/ui/Layout'
import { formatPoints } from '../lib/format'

function iconFor(label: string): ReactNode {
  const l = label.toLowerCase()
  const cls = 'h-5 w-5'
  if (l.includes('kapping')) return <Layers className={cls} strokeWidth={1.7} />
  if (l.includes('soft')) return <Droplets className={cls} strokeWidth={1.7} />
  if (l.includes('trenza')) return <BraidIcon className={cls} />
  if (l.includes('promo')) return <Gift className={cls} strokeWidth={1.7} />
  return <NailPolishIcon className={cls} />
}

/** Cinta destacada (debajo del hero) que lleva a la sección de Mood Points. */
export function PointsBanner() {
  const { pointsPerReward, rewardDiscountPercent, referralDiscountPercent } = moodPoints
  return (
    <a
      id="points-banner"
      href="#mood-points"
      className="group block bg-wine-700 text-white transition hover:bg-wine-800 focus-visible:outline-offset-[-4px]"
    >
      <Container className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 py-3.5 text-center sm:py-4">
        <span className="flex items-center gap-2 font-script text-3xl leading-none sm:text-4xl">
          <Gift className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" /> Mood Points
        </span>
        <span className="text-[0.98rem] font-bold sm:text-lg">
          Cada {pointsPerReward} puntos = {rewardDiscountPercent}% OFF · Recomendá y ganá {referralDiscountPercent}% de descuento
        </span>
        <span className="text-sm font-extrabold underline underline-offset-4 group-hover:no-underline">Ver cómo suman</span>
      </Container>
    </a>
  )
}

/**
 * Etiqueta flotante en la esquina: aparece al pasar la cinta de puntos y desaparece cuando
 * la sección de Mood Points ya está a la vista. Lleva a la sección.
 */
export function PointsBadge() {
  const [heroVisible, setHeroVisible] = useState(true)
  const [bannerVisible, setBannerVisible] = useState(true)
  const [sectionVisible, setSectionVisible] = useState(false)
  const [bookingVisible, setBookingVisible] = useState(false)

  useEffect(() => {
    const hero = document.getElementById('inicio')
    const banner = document.getElementById('points-banner')
    const section = document.getElementById('mood-points')
    const booking = document.getElementById('reservar')
    if (!hero || !banner || !section || !booking || !('IntersectionObserver' in window)) return
    const a = new IntersectionObserver(([e]) => setBannerVisible(e.isIntersecting), { threshold: 0 })
    const b = new IntersectionObserver(([e]) => setSectionVisible(e.isIntersecting), { threshold: 0.15 })
    const c = new IntersectionObserver(([e]) => setBookingVisible(e.isIntersecting), { threshold: 0.05 })
    const h = new IntersectionObserver(([e]) => setHeroVisible(e.isIntersecting), { threshold: 0 })
    h.observe(hero)
    a.observe(banner)
    b.observe(section)
    c.observe(booking)
    return () => {
      a.disconnect()
      b.disconnect()
      c.disconnect()
      h.disconnect()
    }
  }, [])

  const show = !heroVisible && !bannerVisible && !sectionVisible && !bookingVisible
  return (
    <a
      href="#mood-points"
      tabIndex={show ? 0 : -1}
      aria-hidden={!show}
      className={`fixed bottom-[5.5rem] right-3 z-30 flex items-center gap-2 rounded-full bg-wine-700 p-3 text-sm font-extrabold lg:py-2.5 lg:pl-3 lg:pr-4 text-white shadow-[var(--shadow-lift)] transition duration-300 hover:bg-wine-800 lg:bottom-6 lg:right-6 ${
        show ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <Gift className="h-5 w-5" strokeWidth={1.7} aria-hidden="true" />
      <span className="sr-only leading-tight lg:not-sr-only">
        Mood Points
        <span className="block text-[0.72rem] font-bold text-blush-200">{moodPoints.rewardDiscountPercent}% OFF cada {moodPoints.pointsPerReward} puntos</span>
      </span>
    </a>
  )
}

/** Sección exclusivamente informativa: no hay cuentas, saldos ni canje. */
export function MoodPointsSection() {
  const { rules, pointsPerReward, rewardDiscountPercent, referralDiscountPercent, neverExpire } = moodPoints

  return (
    <section id="mood-points" aria-labelledby="mood-points-titulo" className="relative bg-blush-200/55 py-14 sm:py-24">
      <Container>
        <SectionHeading
          id="mood-points-titulo"
          title="Mood Points"
          subtitle="Acumulá puntos con cada servicio y conseguí descuentos. Consultá los detalles con Magalí por WhatsApp."
        />

        <div className="mt-7 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div className="paper rounded-3xl p-5 sm:p-6">
            <h3 className="mb-2 text-[0.95rem] font-extrabold uppercase tracking-[0.14em] text-wine-600">¿Cuánto suma cada servicio?</h3>
            <ul className="divide-y divide-blush-300/80">
              {rules.map((r) => (
                <li key={r.label} className="flex items-center gap-3 py-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blush-200 text-wine-600">
                    {iconFor(r.label)}
                  </span>
                  <span className="flex-1 font-bold text-wine-900">{r.label}</span>
                  <span className="rounded-full bg-blush-200 px-3 py-1 text-[0.95rem] font-extrabold tabular-nums text-wine-700">
                    = {formatPoints(r.points)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <div className="relative overflow-hidden rounded-3xl bg-wine-700 p-6 text-center text-white sm:p-7">
              <Sparkle className="absolute right-5 top-5 h-5 w-5 animate-twinkle text-white/80" />
              <Sparkle className="absolute bottom-6 left-6 h-3.5 w-3.5 animate-twinkle text-white/60 [animation-delay:1.4s]" />
              <Gift className="mx-auto h-10 w-10" strokeWidth={1.4} aria-hidden="true" />
              <p className="mt-2 text-lg font-bold">Cada {pointsPerReward} puntos =</p>
              <p className="font-script text-7xl leading-[1.1] sm:text-8xl">{rewardDiscountPercent}% OFF</p>
              <div className="mt-3 flex justify-center gap-1.5 text-blush-300" aria-hidden="true">
                {Array.from({ length: pointsPerReward }).map((_, i) => (
                  <Heart key={i} filled className="h-5 w-5" />
                ))}
              </div>
              {neverExpire ? <p className="mt-3 text-sm font-semibold text-blush-200">Los puntos no vencen.</p> : null}
            </div>

            <div className="paper flex items-center gap-4 rounded-3xl p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-blush-200 text-wine-600">
                <Megaphone className="h-6 w-6" strokeWidth={1.6} />
              </span>
              <p className="leading-snug">
                <strong className="block text-lg text-wine-800">Recomendá y ganá</strong>
                <span className="text-ink-soft">
                  Quien recomienda recibe un <strong className="text-wine-700">{referralDiscountPercent}% de descuento</strong>.
                </span>
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}
