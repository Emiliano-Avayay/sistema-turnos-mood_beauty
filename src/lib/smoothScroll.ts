/**
 * Desplazamiento suave con duración y curva propias (el `scroll-behavior: smooth` del navegador
 * es muy rápido y no se puede ajustar). Respeta `prefers-reduced-motion`.
 */
let frame = 0

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Duración según la distancia: ni brusca ni lenta (entre 0,8 y 1,4 s). */
export function scrollDuration(distance: number): number {
  return Math.min(1400, Math.max(800, 500 + Math.abs(distance) * 0.35))
}

function headerOffset(): number {
  const value = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
  return Number.isFinite(value) ? value : 0
}

/** Desplaza la página hasta un elemento con animación fluida. */
export function smoothScrollToElement(target: HTMLElement): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const maxY = document.documentElement.scrollHeight - window.innerHeight
  const targetY = Math.min(Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset()), maxY)
  const startY = window.scrollY
  const distance = targetY - startY
  cancelAnimationFrame(frame)
  if (reduce || Math.abs(distance) < 2) {
    window.scrollTo({ top: targetY, behavior: 'instant' })
    return
  }
  const duration = scrollDuration(distance)
  const start = performance.now()
  const cancel = () => cancelAnimationFrame(frame)
  // Si la persona toca o gira la rueda mientras se desplaza, se cede el control.
  window.addEventListener('wheel', cancel, { once: true, passive: true })
  window.addEventListener('touchstart', cancel, { once: true, passive: true })
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / duration)
    window.scrollTo({ top: startY + distance * easeInOutCubic(t), behavior: 'instant' })
    if (t < 1) frame = requestAnimationFrame(step)
    else {
      window.removeEventListener('wheel', cancel)
      window.removeEventListener('touchstart', cancel)
    }
  }
  frame = requestAnimationFrame(step)
}

/** Intercepta los enlaces internos (#seccion) para usar el desplazamiento suave. */
export function installAnchorScrolling(): () => void {
  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null
    if (!link) return
    const id = decodeURIComponent(link.getAttribute('href')!.slice(1))
    if (!id || id === 'contenido') return
    const target = document.getElementById(id)
    if (!target) return
    event.preventDefault()
    smoothScrollToElement(target)
    history.pushState(null, '', `#${id}`)
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }
  document.addEventListener('click', onClick)
  return () => document.removeEventListener('click', onClick)
}
