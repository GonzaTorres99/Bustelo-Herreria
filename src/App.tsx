import { lazy, Suspense, useEffect } from 'react'
import { catalogAvailable } from './data/catalog'
import { useLocationValue } from './data/catalogNavigation'
import { visibleProjects } from './data/projects'
import { Header, Footer } from './components/Layout'
import Home from './pages/Home'
import ProjectDetail from './pages/ProjectDetail'

const Catalog = lazy(() => import('./pages/Catalog'))
const readPath = () => window.location.pathname.replace(/\/+$/, '') || '/'
const homeDescription = document.querySelector('meta[name="description"]')?.getAttribute('content') ?? ''

export default function App() {
  const path = useLocationValue(readPath)
  const home = path === '/'
  const catalog = catalogAvailable && path === '/catalogo'
  const project = visibleProjects.find(item => path === '/proyectos/' + item.slug)
  useEffect(() => {
    const title = catalog ? 'Catálogo de trabajos' : project?.name ?? 'Página no disponible'
    document.title = home ? 'Bustelo Herrería | Herrería de obra en La Plata' : title + ' | Bustelo Herrería'
    if (catalog) document.querySelector('meta[name="description"]')?.setAttribute('content', 'Catálogo de trabajos de herrería a medida de Bustelo Herrería.')
    if (project) document.querySelector('meta[name="description"]')?.setAttribute('content', project.summary)
    if (home) document.querySelector('meta[name="description"]')?.setAttribute('content', homeDescription)
  }, [home, project, catalog])

  // Solo en la carga inicial. Al volver del catálogo el navegador recupera la posición.
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (hash && navigation?.type !== 'back_forward') {
      document.getElementById(hash)?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])
  return <div id="top">
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <Header key={path} home={home} catalog={catalog} />
    <main id="contenido" tabIndex={-1}>
      {home ? <Home /> : catalog ? <Suspense fallback={<p className="shell catalog-loading" role="status">Cargando catálogo…</p>}><Catalog /></Suspense>
        : project ? <ProjectDetail project={project} /> : <section className="shell missing">
        <h1>Página no disponible</h1><a className="button" href="/">Volver al inicio</a>
      </section>}
    </main>
    <Footer />
  </div>
}
