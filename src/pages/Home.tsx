import { useScrollReveal } from '../components/useScrollReveal'
import { Contact } from '../components/Layout'
import { Specialties } from '../components/Specialties'
import { About } from '../components/About'
import { WorkProcess } from '../components/WorkProcess'
import { ProjectCard } from '../components/ProjectCard'
import { visibleProjects } from '../data/projects'
import heroSmall from '../assets/estructura-640.webp'
import heroLarge from '../assets/estructura-1280.webp'

export default function Home() {
  useScrollReveal()
  return <>
    <section id="inicio" tabIndex={-1} aria-labelledby="hero-title" className="hero">
      <div className="hero-copy">
        <h1 id="hero-title"><span>Herrería</span> para grandes obras</h1>
        <p>Estructuras metálicas y herrería de obra para constructoras, desarrolladoras y estudios de arquitectura.</p>
        <div className="hero-actions"><a href="#proyectos" className="button">Ver proyectos</a>
          <a href="#contacto" className="text-link">Contactar</a></div>
      </div>
      <figure className="hero-figure">
        <img src={heroLarge} srcSet={heroSmall + ' 640w, ' + heroLarge + ' 1254w'} sizes="(max-width: 720px) 100vw, 51vw"
          width="1254" height="1254" fetchPriority="high" alt="Encuentro de vigas de acero remachadas, visto desde abajo." />
        <figcaption>Detalle estructural · Imagen ilustrativa</figcaption>
      </figure>
    </section>
    <section id="proyectos" tabIndex={-1} aria-labelledby="projects-title" className="shell section projects">
      <h2 data-reveal id="projects-title">Proyectos destacados</h2>
      {visibleProjects.length ? <ProjectCard project={visibleProjects[0]} />
        : <p className="empty-projects">Para conocer antecedentes de obra, <a className="inline-link" href="#contacto">contactá al taller</a>.</p>}
      {visibleProjects.length > 1 && <div className="project-grid">
        {visibleProjects.slice(1).map(project => <ProjectCard compact key={project.slug} project={project} />)}
      </div>}
    </section>
    <Specialties />
    <WorkProcess />
    <About />
    <Contact />
  </>
}
