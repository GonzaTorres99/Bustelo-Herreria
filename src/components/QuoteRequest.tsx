import { useId, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { categories, type Category } from '../data/catalog'
import { quoteSectionId } from '../data/catalogNavigation'
import { contactEmail, whatsappNumber } from '../data/contact'
import { otherWork, prepareQuote, quoteLimits, quoteWhatsAppUrl, type QuoteErrors, type QuoteField, type QuoteWork } from '../data/quoteRequest'
import { Arrow } from './Layout'
import { useScrollReveal } from './useScrollReveal'
import '../styles/quote-request.css'

const quoteEmailHref = 'mailto:' + contactEmail + '?subject=' + encodeURIComponent('Consulta por un trabajo a medida')

interface QuoteRequestProps {
  defaultCategory?: Category
  work?: QuoteWork
}

export function QuoteRequest({ defaultCategory, work }: QuoteRequestProps) {
  const id = useId()
  const section = useRef<HTMLElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const previewTitle = useRef<HTMLHeadingElement>(null)
  const errorFocus = useRef<QuoteField | undefined>(undefined)
  const [choice, setChoice] = useState<{ context?: string; category: string }>()
  const [errors, setErrors] = useState<QuoteErrors>({})
  const [preview, setPreview] = useState<{ context?: string; message: string } | null>(null)
  const context = work?.id ?? defaultCategory
  const category = (choice?.context === context ? choice?.category : undefined) ?? defaultCategory ?? ''
  const reference = work?.category === category ? work : undefined
  const message = preview?.context === context ? preview?.message : undefined
  useScrollReveal(section)

  useLayoutEffect(() => {
    if (errorFocus.current) {
      const field = form.current?.elements.namedItem(errorFocus.current)
      if (field instanceof HTMLElement) field.focus()
      errorFocus.current = undefined
    } else if (message) {
      previewTitle.current?.focus()
    }
  }, [errors, message])

  function edit(field?: QuoteField) {
    if (field && errors[field]) setErrors(previous => ({ ...previous, [field]: undefined }))
    if (preview) setPreview(null)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const result = prepareQuote(new FormData(event.currentTarget), work)

    if ('errors' in result) {
      errorFocus.current = (Object.keys(result.errors) as QuoteField[])[0]
      setErrors(result.errors)
      setPreview(null)
      return
    }

    if (whatsappNumber) {
      window.location.assign(quoteWhatsAppUrl(whatsappNumber, result.message))
      return
    }
    setErrors({})
    setPreview({ context, message: result.message })
  }

  return <section className="quote-request" id={quoteSectionId} tabIndex={-1} ref={section}
    aria-labelledby={id + '-title'}>
    <div className="shell quote-grid">
      <div className="quote-intro" data-reveal>
        <p className="quote-eyebrow">Presupuestos a medida</p>
        <h2 id={id + '-title'}>Contanos qué necesitás</h2>
        <p className="quote-lead">Hacemos herrería a medida en La Plata. Contanos qué querés hacer y en qué zona.</p>
        <div className="quote-tip">
          <h3>¿Ya tenés medidas o fotos?</h3>
          <p>Indicá medidas aproximadas si las tenés. En WhatsApp podés adjuntar fotos, referencias o planos.</p>
        </div>
      </div>
      <form className="quote-form" ref={form} onSubmit={submit} noValidate data-reveal
        aria-labelledby={id + '-form-title'} aria-describedby={id + '-next'}>
        <h3 id={id + '-form-title'}>Solicitá tu presupuesto</h3>
        <div className="quote-fields">
          <div className="quote-field">
            <label htmlFor={id + '-name'}>Nombre</label>
            <input id={id + '-name'} name="name" autoComplete="name" required maxLength={quoteLimits.name}
              aria-invalid={errors.name ? true : undefined} aria-describedby={errors.name ? id + '-name-error' : undefined}
              onChange={() => edit('name')} />
            {errors.name && <p className="quote-error" id={id + '-name-error'}>{errors.name}</p>}
          </div>
          <div className="quote-field">
            <label htmlFor={id + '-category'}>Tipo de trabajo</label>
            <select id={id + '-category'} name="category" required value={category}
              aria-invalid={errors.category ? true : undefined}
              aria-describedby={errors.category ? id + '-category-error' : reference ? id + '-reference' : undefined}
              onChange={event => {
                setChoice({ context, category: event.target.value })
                edit('category')
              }}>
              <option value="" disabled>Elegí una categoría</option>
              {Object.entries(categories).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              <option value={otherWork}>Otro trabajo</option>
            </select>
            {errors.category && <p className="quote-error" id={id + '-category-error'}>{errors.category}</p>}
          </div>
          {reference && <p className="quote-reference quote-wide" id={id + '-reference'}>
            Trabajo de referencia <strong>{reference.title}</strong>
          </p>}
          <div className="quote-field quote-wide">
            <label htmlFor={id + '-locality'}>Zona o localidad</label>
            <input id={id + '-locality'} name="locality" autoComplete="address-level2" required maxLength={quoteLimits.locality}
              aria-invalid={errors.locality ? true : undefined}
              aria-describedby={errors.locality ? id + '-locality-error' : undefined} onChange={() => edit('locality')} />
            {errors.locality && <p className="quote-error" id={id + '-locality-error'}>{errors.locality}</p>}
          </div>
          <div className="quote-field quote-wide">
            <label htmlFor={id + '-details'}>Detalles del trabajo <span>(opcional)</span></label>
            <textarea id={id + '-details'} name="details" rows={3} maxLength={quoteLimits.details}
              aria-describedby={id + '-details-hint'} onChange={() => edit()} />
            <p className="quote-hint" id={id + '-details-hint'}>Incluí medidas o características. Hasta {quoteLimits.details} caracteres.</p>
          </div>
        </div>
        <div className="quote-actions">
          <button className="button" type="submit">
            {whatsappNumber ? 'Consultar por WhatsApp' : 'Ver mensaje'} <Arrow direction={whatsappNumber ? 'up' : 'right'} />
          </button>
          {!message && !whatsappNumber && <a className="text-link" href={quoteEmailHref}>Consultar por correo</a>}
        </div>
        <p className="quote-hint quote-next" id={id + '-next'}>
          {whatsappNumber ? 'WhatsApp se abre con el mensaje preparado. Podés revisarlo antes de enviarlo.'
            : 'WhatsApp todavía no está disponible. Podés revisar el mensaje y continuar por correo.'}
        </p>
        {message && <div className="quote-preview">
          <h4 tabIndex={-1} ref={previewTitle}>Vista previa del mensaje</h4>
          <p className="quote-message">{message}</p>
          <a className="text-link" href={quoteEmailHref + '&body=' + encodeURIComponent(message)}>
            Abrir correo con este mensaje <Arrow direction="up" />
          </a>
        </div>}
      </form>
    </div>
  </section>
}
