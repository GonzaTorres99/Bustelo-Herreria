import { categories, type CatalogWork, type Category } from './catalog'

export type QuoteWork = Pick<CatalogWork, 'id' | 'category' | 'title'>
export type QuoteField = 'name' | 'category' | 'locality'
export type QuoteErrors = Partial<Record<QuoteField, string>>

export const quoteLimits = { name: 80, locality: 100, details: 600 }
export const otherWork = 'otro'

function cleanText(value: FormDataEntryValue | null) {
  // Con el modificador Unicode solo se reemplazan sustitutos aislados, no pares válidos.
  return typeof value === 'string' ? value.trim().replace(/[\uD800-\uDFFF]/gu, '\uFFFD') : ''
}

export function prepareQuote(data: FormData, work?: QuoteWork): { errors: QuoteErrors } | { message: string } {
  const name = cleanText(data.get('name')).replace(/\s+/g, ' ')
  const locality = cleanText(data.get('locality')).replace(/\s+/g, ' ')
  const details = cleanText(data.get('details'))
  const category = data.get('category')
  const label = category === otherWork ? 'Otro trabajo'
    : typeof category === 'string' && Object.hasOwn(categories, category) ? categories[category as Category] : ''

  const errors: QuoteErrors = {}
  if (!name) errors.name = 'Ingresá tu nombre.'
  if (!label) errors.category = 'Elegí un tipo de trabajo.'
  if (!locality) errors.locality = 'Ingresá la zona o localidad.'
  if (Object.keys(errors).length) return { errors }

  const lines = [
    'Hola, vengo desde la web de Bustelo Herrería y quisiera consultar por un presupuesto.',
    '',
    'Nombre: ' + name,
    'Tipo de trabajo: ' + label,
    'Localidad: ' + locality,
  ]
  if (work && work.category === category) lines.push('Trabajo de referencia: ' + work.title)
  if (details) lines.push('Detalles: ' + details)
  lines.push('', 'Muchas gracias.')
  return { message: lines.join('\n') }
}

export function quoteWhatsAppUrl(number: string, message: string) {
  return 'https://wa.me/' + number + '?text=' + encodeURIComponent(message)
}
