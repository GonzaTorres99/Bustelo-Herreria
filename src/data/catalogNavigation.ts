import { useSyncExternalStore, type MouseEvent } from 'react'
import type { Category } from './catalog'

export const quoteSectionId = 'presupuesto'
export const quoteHash = '#' + quoteSectionId
export const quoteHref = '/catalogo' + quoteHash

function subscribe(notify: () => void) {
  window.addEventListener('popstate', notify)
  window.addEventListener('catalog-navigation', notify)
  return () => {
    window.removeEventListener('popstate', notify)
    window.removeEventListener('catalog-navigation', notify)
  }
}

export function useLocationValue(read: () => string) {
  return useSyncExternalStore(subscribe, read)
}

export function catalogHref(category: Category | 'all', workId?: string) {
  const params = new URLSearchParams({ categoria: category })
  if (workId) params.set('trabajo', workId)
  return '/catalogo?' + params
}

export function navigateCatalog(href: string, replace = false) {
  const url = new URL(href, window.location.href)
  if (url.href === window.location.href) return
  if (replace) window.history.replaceState(window.history.state, '', url)
  else window.history.pushState(null, '', url)
  window.dispatchEvent(new Event('catalog-navigation'))
}

export function focusQuoteSection() {
  const section = document.getElementById(quoteSectionId)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({ behavior: 'instant' })
}

export function followCatalogLink(event: MouseEvent<HTMLAnchorElement>) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  const entering = window.location.pathname !== '/catalogo'
  navigateCatalog(event.currentTarget.href)
  if (event.currentTarget.hash === quoteHash) {
    focusQuoteSection()
  } else if (entering) {
    document.getElementById('contenido')?.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }
}
