import '../styles/about.css'

export function About() {
  return <section id="nosotros" tabIndex={-1} aria-labelledby="about-label about-title" className="about band">
    <div className="shell about-grid">
      <header data-reveal>
        <p id="about-label" className="micro">Nosotros</p>
        <h2 id="about-title">El oficio está en los detalles</h2>
      </header>
      <p data-reveal className="about-years">
        <span className="sr-only">Más de treinta años de herrería en La Plata.</span>
        <span aria-hidden="true" className="about-number">+30</span>
        <span aria-hidden="true" className="about-caption">años de herrería en La Plata</span>
      </p>
      <p data-reveal className="about-story">En Bustelo Herrería definimos con vos cómo se integra cada pieza a la obra. En nuestro taller cuidamos tanto el ajuste de una baranda como la unión de las vigas de una cubierta.</p>
      <ul data-reveal className="about-strengths" role="list">
        <li>Obras de gran escala</li>
        <li>Fabricación a medida</li>
        <li>Instalación en obra</li>
      </ul>
    </div>
  </section>
}
