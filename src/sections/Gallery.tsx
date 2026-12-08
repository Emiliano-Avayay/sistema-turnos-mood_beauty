import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { galleryItems } from '../config/photos'
import type { GalleryItem } from '../config/types'
import { Container, SectionHeading } from '../components/ui/Layout'
import { Photo } from '../components/ui/Photo'

type Filter = 'todo' | 'unas' | 'trenzas'
const filters: { id: Filter; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'unas', label: 'Uñas' },
  { id: 'trenzas', label: 'Trenzas' },
]

function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: GalleryItem[]
  index: number
  onClose: () => void
  onChange: (index: number) => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const item = items[index]
  const count = items.length

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const go = (delta: number) => onChange((index + delta + count) % count)

  const btn =
    'grid h-12 w-12 place-items-center rounded-full bg-cream/95 text-wine-700 shadow-soft transition hover:bg-white active:scale-95'

  return (
    <dialog
      ref={ref}
      aria-label={`Foto ${index + 1} de ${count}: ${item.alt}`}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        if (e.key === 'ArrowLeft') go(-1)
      }}
      className="m-auto max-h-[94dvh] w-[min(94vw,32rem)] overflow-visible rounded-3xl bg-transparent p-0 backdrop:bg-wine-900/75"
    >
      <div className="relative">
        <div className="aspect-[4/5] max-h-[80dvh] w-full overflow-hidden rounded-3xl border-4 border-white bg-blush-200 shadow-[var(--shadow-lift)]">
          <Photo slot={item} kind={item.category === 'unas' ? 'nails' : 'braids'} />
        </div>
        <button type="button" className={`${btn} absolute -right-1 -top-1 sm:-right-3 sm:-top-3`} onClick={onClose} aria-label="Cerrar">
          <X className="h-6 w-6" />
        </button>
        {count > 1 ? (
          <>
            <button type="button" className={`${btn} absolute left-2 top-1/2 -translate-y-1/2`} onClick={() => go(-1)} aria-label="Foto anterior">
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button type="button" className={`${btn} absolute right-2 top-1/2 -translate-y-1/2`} onClick={() => go(1)} aria-label="Foto siguiente">
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        ) : null}
        <p className="mt-3 text-center text-sm font-bold text-white">
          {item.alt} · {index + 1}/{count}
        </p>
      </div>
    </dialog>
  )
}

export function Gallery() {
  const [filter, setFilter] = useState<Filter>('todo')
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  const items = useMemo(
    () => (filter === 'todo' ? galleryItems : galleryItems.filter((i) => i.category === filter)),
    [filter],
  )
  const visibleFilters = filters.filter((f) => f.id === 'todo' || galleryItems.some((i) => i.category === f.id))
  const hasFilters = visibleFilters.length > 2

  return (
    <section id="galeria" aria-labelledby="galeria-titulo" className="relative bg-blush-200/55 py-12 sm:py-20">
      <Container>
        <SectionHeading
          id="galeria-titulo"
          title="Galería"
          subtitle="Algunos de los trabajos de Mood Beauty."
        />

        {hasFilters ? (
        <div role="group" aria-label="Filtrar galería" className="mt-5 flex flex-wrap gap-2">
          {visibleFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`min-h-11 rounded-full border-2 px-5 font-bold transition ${
                filter === f.id
                  ? 'border-wine-700 bg-wine-700 text-white'
                  : 'border-blush-300 bg-cream text-wine-700 hover:border-blush-500'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        ) : null}

        <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {items.map((item, i) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => setOpenIndex(i)}
                className="group polaroid block w-full overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)] sm:p-1.5"
              >
                <span className="sr-only">Ampliar foto: </span>
                <span className="block aspect-[4/5] overflow-hidden bg-blush-200">
                  <Photo slot={item} kind={item.category === 'unas' ? 'nails' : 'braids'} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Container>

      {openIndex !== null ? (
        <Lightbox items={items} index={openIndex} onChange={setOpenIndex} onClose={() => setOpenIndex(null)} />
      ) : null}
    </section>
  )
}
