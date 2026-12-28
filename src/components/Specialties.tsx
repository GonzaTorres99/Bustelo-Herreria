import type { CSSProperties } from 'react'
import { Arrow } from './Layout'
import { categories } from '../data/catalog'
import { catalogHref, followCatalogLink } from '../data/catalogNavigation'
import { representative, specialties } from '../data/specialties'
import { useCatalogWorks } from '../data/useCatalogWorks'
import '../styles/specialties.css'

export function Specialties() {
  const { works, status } = useCatalogWorks()
  const loading = status === 'loading'
  const entries = specialties.map(specialty => ({ ...specialty, work: representative(works, specialty.category) }))
  const illustrated = entries.filter(entry => loading || entry.work)
  const services = entries.filter(entry => !loading && !entry.work)

  return <section id="especialidades" tabIndex={-1} aria-labelledby="specialties-title" className="specialties band">
    <div className="shell">
      <header data-reveal className="specialties-heading">
        <div><h2 id="specialties-title">Especialidades</h2>
          <p>Herrería a medida para conectar espacios, resolver accesos y equipar la obra.</p></div>
        {works.length > 0 ? <a className="text-link" href={catalogHref('all')} onClick={followCatalogLink}>
          Ver catálogo completo <Arrow />
        </a> : loading && <span className="text-link invisible" aria-hidden="true">Ver catálogo completo <Arrow /></span>}
      </header>
      <div className={illustrated.length > 0 && services.length > 0 ? 'specialties-partial' : undefined}>
        {illustrated.length > 0 && <ul className="specialties-photos" data-count={illustrated.length} aria-busy={loading}>
          {illustrated.map(({ category, portrait, work }) => {
            const photo = work?.cover
            const ratio = photo ? photo.width / photo.height : portrait ? 0.75 : 4 / 3
            const caption = <span className="specialties-caption">
              <span>{categories[category]}</span><span className={work ? undefined : 'invisible'}><Arrow direction="up" /></span>
            </span>
            return <li data-reveal key={category} style={{ '--ratio': ratio } as CSSProperties}>
              {work && photo ? <a href={catalogHref(category, work.id)} onClick={followCatalogLink}
                aria-label={'Explorar ' + categories[category]}>
                <span className="specialties-frame" data-portrait={ratio < 1}>
                  <img src={photo.src} width={photo.width} height={photo.height} alt={photo.alt} loading="lazy" decoding="async" />
                </span>{caption}
              </a> : <div className="specialties-placeholder"><span className="specialties-frame" />{caption}</div>}
            </li>
          })}
        </ul>}
        {services.length > 0 && <dl className="specialties-services">{services.map(({ category, description }) =>
          <div key={category}><dt>{categories[category]}</dt><dd>{description}</dd></div>
        )}</dl>}
      </div>
      <aside data-reveal className="specialties-workshop" aria-labelledby="workshop-title">
        <div><h3 id="workshop-title">Estructuras metálicas y herrería de obra</h3>
          <p>Consultá por estructuras para techos, rejas, cerramientos y otros trabajos especiales a medida.</p></div>
        <a className="button" href="#contacto">Consultar al taller <Arrow /></a>
      </aside>
    </div>
  </section>
}
