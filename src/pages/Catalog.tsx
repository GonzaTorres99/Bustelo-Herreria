import { useEffect, useLayoutEffect, useRef } from 'react'
import { useScrollReveal } from '../components/useScrollReveal'
import { Arrow } from '../components/Layout'
import { CatalogExplorer } from '../components/CatalogExplorer'
import { QuoteRequest } from '../components/QuoteRequest'
import { categories, type CatalogWork, type Category } from '../data/catalog'
import { focusQuoteSection, navigateCatalog, quoteHash, useLocationValue } from '../data/catalogNavigation'
import { representative } from '../data/specialties'
import { useCatalogWorks } from '../data/useCatalogWorks'
import '../styles/catalog.css'

const filterOptions = [
  { id: 'all' as const, label: 'Todos' },
  ...(Object.keys(categories) as Category[]).map(id => ({ id, label: categories[id] })),
]

function CatalogOverview({ works, onSelect }: { works: CatalogWork[]; onSelect: (work: CatalogWork) => void }) {
  const grid = useRef<HTMLUListElement>(null)
  useScrollReveal(grid)
  return <ul ref={grid} className="catalog-grid">{works.map((work, index) =>
    <li data-reveal key={work.id}>
      <button className="catalog-card" type="button" aria-label={'Ver trabajo. ' + work.title} onClick={() => onSelect(work)}>
        <img src={work.cover.src} alt={work.cover.alt} width={work.cover.width} height={work.cover.height}
          style={{ objectFit: work.cover.framing }} loading={index === 0 ? 'eager' : 'lazy'} />
        <span className="catalog-caption">
          <span className="catalog-category">{categories[work.category]}</span>
          <span className="catalog-title">{work.title}</span>
          <span className="catalog-open" aria-hidden="true"><Arrow /></span>
        </span>
      </button>
    </li>)}</ul>
}

const readSearch = () => window.location.search

export default function Catalog() {
  const { works, status } = useCatalogWorks()
  const search = useLocationValue(readSearch)
  const filters = useRef<HTMLDivElement>(null)
  const params = new URLSearchParams(search)
  const requested = params.get('categoria')
  const requestedWork = params.get('trabajo')
  const availableCategories = new Set(works.map(item => item.category))
  const category = requested === 'all' ? 'all' : works.find(item => item.category === requested)?.category
    ?? (availableCategories.has('escaleras') ? 'escaleras' : works[0]?.category)
  const visible = works.filter(item => category === 'all' || item.category === category)
  const work = category && category !== 'all'
    ? visible.find(item => requested === category && item.id === requestedWork) ?? representative(visible, category)
    : undefined

  // El destino se monta con el catálogo y puede cambiar de posición al cargar la revisión local.
  useLayoutEffect(() => {
    if (status === 'loading' || window.location.hash !== quoteHash) return
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (navigation?.type !== 'back_forward') focusQuoteSection()
  }, [status])

  // Mantener la opción activa a la vista sin desplazar la página al volver del historial.
  useLayoutEffect(() => {
    const rail = filters.current
    const active = rail?.querySelector('button[aria-pressed="true"]')
    if (!rail || !active) return
    const bounds = rail.getBoundingClientRect()
    const item = active.getBoundingClientRect()
    if (item.left < bounds.left || item.right > bounds.right) {
      rail.scrollLeft += (item.left + item.right - bounds.left - bounds.right) / 2
    }
  }, [category])

  // Una URL válida y breve puede omitir el trabajo. Corregir enlaces caducos sin sumar historial.
  useEffect(() => {
    if (status !== 'ready' || !category) return
    const url = new URL(window.location.href)
    if (url.search !== search) return
    if (requested !== null || requestedWork !== null) url.searchParams.set('categoria', category)
    if (requestedWork !== null) {
      if (work) url.searchParams.set('trabajo', work.id)
      else url.searchParams.delete('trabajo')
    }
    navigateCatalog(url.href, true)
  }, [status, search, category, work, requested, requestedWork])

  function select(categoryId: Category | 'all', item?: CatalogWork) {
    const url = new URL(window.location.href)
    const nextWork = item ?? (categoryId === 'all' ? undefined : representative(works, categoryId))
    if (categoryId === category && nextWork?.id === work?.id) return
    if (url.hash === quoteHash) url.hash = ''
    url.searchParams.set('categoria', categoryId)
    if (item) url.searchParams.set('trabajo', item.id)
    else url.searchParams.delete('trabajo')
    navigateCatalog(url.href)
  }

  function openFromOverview(item: CatalogWork) {
    select(item.category, item)
    // La tarjeta desaparece. Devolver el foco al filtro que encabeza el trabajo.
    const button = filters.current?.querySelector<HTMLButtonElement>(`[data-category="${item.category}"]`)
    button?.focus({ preventScroll: true })
    button?.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' })
  }

  return <>
    <header className="catalog-heading">
      <div className="shell">
        <h1><span>Catálogo</span> de&nbsp;trabajos</h1>
        <p>Una selección de trabajos de herrería a medida.</p>
      </div>
    </header>
    <section aria-label="Trabajos de herrería" className="shell catalog-content" aria-busy={status === 'loading'}>
      <div className="catalog-tools">
        {works.length ? <>
          <div ref={filters} role="group" aria-label="Filtrar por categoría" className="catalog-filters">
            {filterOptions.filter(item => item.id === 'all' || availableCategories.has(item.id)).map(item =>
              <button key={item.id} type="button" data-category={item.id} aria-pressed={item.id === category}
                onClick={() => select(item.id)}>{item.label}</button>)}
          </div>
          <p className="catalog-count">{visible.length === 1 ? '1 trabajo' : visible.length + ' trabajos'}</p>
        </> : <p role="status" className="catalog-message">{status === 'error'
          ? 'No se pudo cargar el catálogo. Volvé a cargar la página para reintentar.'
          : status === 'ready' ? 'Todavía no hay trabajos disponibles.' : 'Cargando trabajos…'}</p>}
      </div>
      {category === 'all' ? <CatalogOverview works={visible} onSelect={openFromOverview} />
        : work && <CatalogExplorer works={visible} work={work}
          onSelect={item => select(item.category, item)} />}
    </section>
    <QuoteRequest defaultCategory={requested === category && category !== 'all' ? category : undefined}
      work={work?.id === requestedWork ? work : undefined} />
  </>
}
