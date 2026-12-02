import { useEffect, useRef, useState } from 'react'
import { Arrow } from '../components/Layout'
import { CatalogExplorer } from '../components/CatalogExplorer'
import { categories, localReview, publishedWorks, type CatalogWork, type Category } from '../data/catalog'
import '../styles/catalog.css'

async function loadWorks(): Promise<CatalogWork[]> {
  if (!localReview) return publishedWorks
  const response = await fetch('/__catalogo-local/trabajos')
  if (!response.ok) throw new Error('Catálogo local no disponible')
  const review: CatalogWork[] = await response.json()
  const publishedIds = new Set(publishedWorks.map(work => work.id))
  return [...publishedWorks, ...review.filter(work => !publishedIds.has(work.id))]
}

const catalog = loadWorks()
const filterOptions = [
  { id: 'all' as const, label: 'Todos' },
  ...(Object.keys(categories) as Category[]).map(id => ({ id, label: categories[id] })),
]

function CatalogOverview({ works, onSelect }: { works: CatalogWork[]; onSelect: (work: CatalogWork) => void }) {
  return <ul className="catalog-grid">{works.map((work, index) =>
    <li key={work.id}>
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

type Selection = { category: Category | 'all'; workId?: string }

export default function Catalog() {
  const [works, setWorks] = useState<CatalogWork[] | null>(localReview ? null : publishedWorks)
  const [failed, setFailed] = useState(false)
  const [selection, setSelection] = useState<Selection | null>(null)
  const filters = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let mounted = true
    catalog.then(items => { if (mounted) setWorks(items) }, () => { if (mounted) setFailed(true) })
    return () => { mounted = false }
  }, [])

  const initial = works?.find(work => work.category === 'escaleras' && work.id === 'escalera-01') ?? works?.[0]
  const category = selection?.category ?? initial?.category
  const visible = (works ?? []).filter(work => category === 'all' || work.category === category)
  const activeId = selection ? selection.workId : initial?.id
  const work = visible.find(item => item.id === activeId) ?? visible[0]
  const availableCategories = new Set(works?.map(item => item.category))

  function openFromOverview(item: CatalogWork) {
    setSelection({ category: item.category, workId: item.id })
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
    <section aria-label="Trabajos de herrería" className="shell catalog-content">
      <div className="catalog-tools">
        {works?.length ? <>
          <div ref={filters} role="group" aria-label="Filtrar por categoría" className="catalog-filters">
            {filterOptions.filter(item => item.id === 'all' || availableCategories.has(item.id)).map(item =>
              <button key={item.id} type="button" data-category={item.id} aria-pressed={item.id === category}
                onClick={() => setSelection({ category: item.id })}>{item.label}</button>)}
          </div>
          <p className="catalog-count">{visible.length === 1 ? '1 trabajo' : visible.length + ' trabajos'}</p>
        </> : <p role="status" className="catalog-message">{failed
          ? 'No se pudo cargar el catálogo. Volvé a cargar la página para reintentar.'
          : works ? 'Todavía no hay trabajos disponibles.' : 'Cargando trabajos…'}</p>}
      </div>
      {category === 'all' ? <CatalogOverview works={visible} onSelect={openFromOverview} />
        : work && <CatalogExplorer works={visible} work={work}
          onSelect={item => setSelection({ category: item.category, workId: item.id })} />}
    </section>
    <section className="shell catalog-contact" aria-labelledby="catalog-contact-title">
      <h2 id="catalog-contact-title">¿Tenés otro trabajo en mente?</h2>
      <a className="text-link" href="mailto:busteloherreria@hotmail.com?subject=Consulta%20por%20un%20trabajo%20a%20medida">
        Consultar al taller <Arrow direction="up" />
      </a>
    </section>
  </>
}
