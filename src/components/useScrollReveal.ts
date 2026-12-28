import { useEffect, type RefObject } from 'react'

// El contenido permanece visible hasta que el observador confirma una entrada desde abajo.
export function useScrollReveal(scope?: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (typeof IntersectionObserver !== 'function') return
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (motion.matches) return

    const root = scope?.current ?? document.querySelector('main')
    if (!root) return
    const items = root.querySelectorAll<HTMLElement>('[data-reveal]')
    if (!items.length) return
    const below = new WeakSet<Element>()
    const observer = new IntersectionObserver(entries => {
      const rows = new Map<number, number>()
      for (const { target, isIntersecting, boundingClientRect: rect } of entries) {
        if (!isIntersecting && rect.top >= window.innerHeight) {
          below.add(target)
          continue
        }
        observer.unobserve(target)
        // Omitir el primer cuadro, saltos de historial, destinos de anclas y foco.
        if (isIntersecting && below.has(target) && rect.top > window.innerHeight * .45
          && !target.matches(':focus-within, section:target > h2')) {
          // Escalonar solo los elementos que entran juntos en una misma fila.
          const row = Math.round(rect.top)
          const step = rows.get(row) ?? 0
          rows.set(row, step + 1)
          if (target instanceof HTMLElement) target.style.setProperty('--step', String(Math.min(step, 3)))
          target.classList.add('is-entering')
        }
      }
    }, { rootMargin: '0px 0px 8px' })
    items.forEach(item => observer.observe(item))

    function stop() {
      observer.disconnect()
      items.forEach(item => {
        item.classList.remove('is-entering')
        item.style.removeProperty('--step')
      })
    }
    motion.addEventListener('change', stop, { once: true })
    return () => {
      motion.removeEventListener('change', stop)
      stop()
    }
  }, [scope])
}
