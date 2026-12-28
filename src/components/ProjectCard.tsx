import { readyForPublication, responsivePhoto, type Project } from '../data/projects'
import { Arrow } from './Layout'

export function ProjectCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const url = '/proyectos/' + project.slug
  const { cover } = project
  const sizes = compact ? '(max-width: 720px) 44vw, min(29vw, 488px)'
    : '(max-width: 720px) 91vw, (max-width: 1000px) 45vw, min(53vw, 872px)'
  const image = <img src={cover.src} {...responsivePhoto(cover, 'auto, ' + sizes)} alt={cover.alt}
    width={cover.width} height={cover.height} loading="lazy" />

  if (compact) return <article className="project-tile" data-reveal>
    <a href={url} aria-label={project.name}>
      <span className="project-frame">{image}</span>
      <h3>{project.name} <Arrow direction="up" /></h3>
    </a>
  </article>

  return <article className="project-card" data-reveal>
    <a href={url} className="project-photo" aria-label={'Ver ficha de ' + project.name}>
      {image}
    </a>
    <div className="project-copy">
      <p className="micro">{project.category}</p>
      <h3><a href={url}>{project.name}</a></h3>
      <p>{project.title && project.title + '. '}{project.summary}</p>
      <dl className="facts">
        <div><dt>Ubicación</dt><dd>{project.location}</dd></div>
        <div><dt>Obra integral</dt><dd>{project.overallPeriod}</dd></div>
      </dl>
      {!readyForPublication(project) && <p className="editor-note">Ficha en preparación. Participación de Bustelo pendiente de validación.</p>}
      <a className="text-link" href={url}>Ver ficha de obra <Arrow /></a>
    </div>
  </article>
}
