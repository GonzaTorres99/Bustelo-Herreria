import { useEffect, useState, type CSSProperties } from 'react'
import { Arrow } from '../components/Layout'
import { PhotoViewer } from '../components/PhotoViewer'
import { categories, localReview, publishedWorks, type CatalogWork, type Category } from '../data/catalog'
import '../styles/catalog.css'

function inquiry(subject: string) {
  return 'mailto:busteloherreria@hotmail.com?subject=' + encodeURIComponent(subject)
}

async function loadWorks(): Promise<CatalogWork[]> {
  if (!localReview) return publishedWorks
  const response = await fetch('/__catalogo-local/trabajos')
  if (!response.ok) throw new Error('Catálogo local no disponible')
  const review: CatalogWork[] = await response.json()
  const publishedIds = new Set(publishedWorks.map(work => work.id))
  return [...publishedWorks, ...review.filter(work => !publishedIds.has(work.id))]
}

// La página se importa al entrar en la ruta. StrictMode comparte esta lectura.
const catalog = loadWorks()

// Una fila usa la misma altura de foto, repartiendo el ancho según cada original.
// Las plazas vacías conservan su espacio al filtrar una categoría corta.
function rowShare(works: CatalogWork[], index: number, columns: number) {
  const start = index - index % columns
  const row = works.slice(start, start + columns)
  const total = row.reduce((sum, { cover }) => sum + cover.width / cover.height, columns - row.length)
  const { cover } = works[index]
  return (cover.width / cover.height) / total
}

export default function Catalog() {
  const [works, setWorks] = useState<CatalogWork[] | null>(localReview ? null : publishedWorks)
  const [failed, setFailed] = useState(false)
  const [filter, setFilter] = useState<Category | 'all'>('all')
  const [selection, setSelection] = useState<{ work: CatalogWork; button: HTMLButtonElement } | null>(null)
  useEffect(() => {
    let mounted = true
    catalog.then(items => { if (mounted) setWorks(items) }, () => { if (mounted) setFailed(true) })
    return () => { mounted = false }
  }, [])
  const visible = (works ?? []).filter(work => filter === 'all' || work.category === filter)
  const filters = (Object.keys(categories) as Category[]).map(id => ({
    id, label: categories[id], count: works?.filter(work => work.category === id).length ?? 0,
  })).filter(item => item.count > 0)

  return <>
    <header className="catalog-heading">
      <div className="shell">
        <h1><span>Catálogo</span> de&nbsp;trabajos</h1>
        <p>Herrería a medida para distintos espacios y necesidades.</p>
      </div>
    </header>
    <section aria-label="Trabajos de herrería" className="shell catalog-content">
      {works?.length ? <div role="group" aria-label="Filtrar por categoría" className="catalog-filters">
        {[{ id: 'all' as const, label: 'Todos', count: works.length }, ...filters].map(item =>
          <button key={item.id} type="button" aria-pressed={item.id === filter} onClick={() => setFilter(item.id)}>
            {item.label} <span>{item.count}</span>
          </button>)}
      </div> : null}
      <p role="status" className={visible.length ? 'sr-only' : ''}>
        {failed ? 'No se pudo cargar el catálogo. Volvé a cargar la página para reintentar.'
          : !works ? 'Cargando trabajos…' : !works.length ? 'Todavía no hay trabajos disponibles.'
          : visible.length + (visible.length === 1 ? ' ficha disponible' : ' fichas disponibles')}
      </p>
      <ul className="catalog-grid">{visible.map((work, index) =>
        <li key={work.id} style={{
          '--share-three': rowShare(visible, index, 3), '--share-two': rowShare(visible, index, 2),
        } as CSSProperties}>
          <button className="catalog-card" type="button" aria-haspopup="dialog" aria-label={'Ampliar. ' + work.title}
            onClick={event => setSelection({ work, button: event.currentTarget })}>
            <img src={work.cover.src} alt={work.cover.alt} width={work.cover.width} height={work.cover.height}
              style={{ objectFit: work.cover.framing }} loading={index === 0 ? 'eager' : 'lazy'} />
            <span className="catalog-caption">{work.title}<Arrow direction="up" /></span>
          </button>
        </li>)}</ul>
    </section>
    <section className="detail-contact catalog-contact" aria-labelledby="catalog-contact-title">
      <div className="shell"><div><h2 id="catalog-contact-title">¿Tenés un trabajo en mente?</h2>
        <p>Consultanos por una solución a medida.</p></div>
        <a className="button" href={inquiry('Consulta por un trabajo a medida')}>Consultar al taller <Arrow /></a>
      </div>
    </section>
    {selection && <PhotoViewer title={selection.work.title} category={categories[selection.work.category]}
      images={[selection.work.cover, ...selection.work.photos]} initialIndex={0} trigger={selection.button}
      onClose={() => setSelection(null)}
      action={<a className="text-link viewer-inquiry" href={inquiry('Consulta por un trabajo similar a ' + selection.work.title)}>
        Consultar por un trabajo similar <Arrow direction="up" />
      </a>} />}
  </>
}
