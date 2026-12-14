import { BookingProvider } from './booking/BookingContext'
import { BookingSection } from './booking/BookingSection'
import { FloatingCta } from './components/layout/FloatingCta'
import { Footer } from './components/layout/Footer'
import { Header } from './components/layout/Header'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { Gallery } from './sections/Gallery'
import { Hero } from './sections/Hero'
import { MoodPointsSection, PointsBadge, PointsBanner } from './sections/MoodPoints'
import { Services } from './sections/Services'

export default function App() {
  return (
    <BookingProvider>
      <a
        href="#contenido"
        className="sr-only z-50 rounded-full bg-wine-700 px-5 py-3 font-bold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Saltar al contenido
      </a>
      <Header />
      <main id="contenido">
        <Hero />
        <PointsBanner />
        <About />
        <Services />
        <MoodPointsSection />
        <Gallery />
        <BookingSection />
        <Contact />
      </main>
      <Footer />
      <FloatingCta />
      <PointsBadge />
    </BookingProvider>
  )
}
