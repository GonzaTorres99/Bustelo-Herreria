import { Arrow } from './Layout'
import '../styles/work-process.css'

const steps = [
  { number: '01', title: 'Consulta inicial', description: 'Conocemos tu necesidad, analizamos la información disponible y evaluamos el trabajo a realizar.' },
  { number: '02', title: 'Medición', description: 'Relevamos las medidas y características del espacio para definir una solución adecuada.' },
  { number: '03', title: 'Presupuesto', description: 'Definimos el alcance del trabajo y presentamos el presupuesto correspondiente.' },
  { number: '04', title: 'Fabricación', description: 'Fabricamos las piezas a medida en nuestro taller, según las características del proyecto.' },
  { number: '05', title: 'Instalación', description: 'Realizamos la instalación y completamos la entrega del trabajo.' },
] as const

export function WorkProcess() {
  return <section id="como-trabajamos" tabIndex={-1} aria-labelledby="work-process-title" className="work-process band">
    <div className="shell">
      <header data-reveal className="work-process-heading">
        <p className="micro">Cómo trabajamos</p>
        <h2 id="work-process-title">De la idea a la instalación</h2>
      </header>
      <ol className="work-process-steps" role="list">
        {steps.map(({ number, title, description }) => <li data-reveal key={number}>
          <span className="work-process-number" aria-hidden="true">{number}</span>
          <div className="work-process-copy"><h3>{title}</h3><p>{description}</p></div>
        </li>)}
      </ol>
      <a data-reveal className="text-link work-process-contact" href="#contacto">Hablemos de tu proyecto <Arrow /></a>
    </div>
  </section>
}
