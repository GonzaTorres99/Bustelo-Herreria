import { useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { categories, type CatalogPhoto, type CatalogWork } from '../data/catalog'
import { catalogHref, followCatalogLink, quoteHash } from '../data/catalogNavigation'
import { contactEmail } from '../data/contact'
import { Arrow } from './Layout'
import { PhotoViewer } from './PhotoViewer'

function navigateThumbnails(event: KeyboardEvent<HTMLDivElement>) {
  const buttons = Array.from(event.currentTarget.querySelectorAll('button'))
  const index = buttons.indexOf(event.target as HTMLButtonElement)
  if (index < 0) return
  let next: number
  switch (event.key) {
    case 'ArrowRight': case 'ArrowDown': next = (index + 1) % buttons.length; break
    case 'ArrowLeft': case 'ArrowUp': next = (index + buttons.length - 1) % buttons.length; break
    case 'Home': next = 0; break
    case 'End': next = buttons.length - 1; break
    default: return
  }
  event.preventDefault()
  buttons[next].focus({ preventScroll: true })
  buttons[next].click()
}

function WorkSelector({ works, work, onSelect }: ExplorerProps) {
  const rail = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const list = rail.current
    const active = list?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')
    if (!list || !active) return
    const item = active.getBoundingClientRect()
    const bounds = list.getBoundingClientRect()
    if (item.bottom > bounds.bottom) list.scrollTop += item.bottom - bounds.bottom
    if (item.top < bounds.top) list.scrollTop += item.top - bounds.top
    if (item.right > bounds.right) list.scrollLeft += item.right - bounds.right
    if (item.left < bounds.left) list.scrollLeft += item.left - bounds.left
  }, [work.id])
  return <div className="work-selector">
    <span className="selector-label" aria-hidden="true">Trabajos</span>
    <div className="work-rail" role="group" aria-label={'Trabajos de ' + categories[work.category]}
      ref={rail} onKeyDown={navigateThumbnails}>
      {works.map(item => <button type="button" key={item.id} aria-label={item.title} title={item.title}
        aria-pressed={item.id === work.id} onClick={() => onSelect(item)}>
        <img src={item.cover.src} alt="" width={item.cover.width} height={item.cover.height} loading="lazy" />
      </button>)}
    </div>
  </div>
}

function MainPhoto({ photo }: { photo: CatalogPhoto }) {
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  return <div className="catalog-photo-surface" aria-busy={state === 'loading'}>
    {state !== 'ready' && <p role="status">{state === 'error' ? 'No se pudo cargar esta fotografía.' : 'Cargando fotografía…'}</p>}
    {state !== 'error' && <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height}
      fetchPriority="high" onLoad={() => setState('ready')} onError={() => setState('error')} />}
  </div>
}

function PhotoStage({ work, inquiry }: { work: CatalogWork; inquiry: string }) {
  const images = [work.cover, ...work.photos]
  const [source, setSource] = useState(work.cover.src)
  const [trigger, setTrigger] = useState<HTMLButtonElement | null>(null)
  const photo = images.find(item => item.src === source) ?? work.cover
  return <div className="catalog-photo-stage">
    <MainPhoto key={photo.src} photo={photo} />
    <div className="photo-tools">
      {images.length > 1 && <div role="group" aria-label="Vistas del trabajo" className="photo-choices" onKeyDown={navigateThumbnails}>
        <span className="selector-label" aria-hidden="true">Vistas</span>
        {images.map((item, index) => <button key={item.src} type="button" aria-pressed={photo.src === item.src}
          aria-label={`Vista ${index + 1} de ${images.length}. ${item.alt}`} onClick={() => setSource(item.src)}>
          <img src={item.src} width={item.width} height={item.height} alt="" />
        </button>)}
      </div>}
      <button className="photo-expand" type="button" aria-haspopup="dialog" aria-label="Ampliar fotografía"
        onClick={event => setTrigger(event.currentTarget)}>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" />
        </svg> Ampliar
      </button>
    </div>
    {trigger && <PhotoViewer title={work.title} category={categories[work.category]}
      images={images} initialIndex={images.indexOf(photo)} trigger={trigger} onClose={() => setTrigger(null)}
      action={<a className="text-link viewer-inquiry" href={inquiry}>Consultar por un trabajo similar <Arrow direction="up" /></a>} />}
  </div>
}

interface ExplorerProps {
  works: CatalogWork[]
  work: CatalogWork
  onSelect: (work: CatalogWork) => void
}

export function CatalogExplorer({ works, work, onSelect }: ExplorerProps) {
  const index = works.findIndex(item => item.id === work.id)
  const hasSelector = works.length > 1
  const inquiry = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent('Consulta por un trabajo similar a ' + work.title)
  function move(step: number) {
    onSelect(works[(index + step + works.length) % works.length])
  }
  return <article className="catalog-explorer" aria-labelledby="work-title">
    <div className="catalog-gallery">
      {hasSelector && <WorkSelector works={works} work={work} onSelect={onSelect} />}
      <PhotoStage key={work.id} work={work} inquiry={inquiry} />
    </div>
    <div className="work-details">
      <div className="work-copy">
        <p className="work-category">{categories[work.category]}</p>
        <h2 id="work-title">{work.title}</h2>
        {work.description && <p className="work-description">{work.description}</p>}
        {work.details?.length ? <dl className="work-facts">{work.details.map(detail =>
          <div key={detail.label}><dt>{detail.label}</dt><dd>{detail.value}</dd></div>)}</dl> : null}
        <a className="button work-inquiry" href={catalogHref(work.category, work.id) + quoteHash} onClick={followCatalogLink}>
          Presupuestar un trabajo similar <Arrow direction="down" />
        </a>
      </div>
      {hasSelector && <nav className="work-pager" aria-label="Recorrer trabajos">
        <p role="status">Trabajo {index + 1} de {works.length}<span className="sr-only">. {work.title}</span></p>
        <div>
          <button type="button" aria-label="Trabajo anterior" onClick={() => move(-1)}><Arrow direction="left" /></button>
          <button type="button" aria-label="Trabajo siguiente" onClick={() => move(1)}><Arrow /></button>
        </div>
      </nav>}
    </div>
  </article>
}
