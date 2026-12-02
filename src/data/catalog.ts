export const categories = {
  barandas: 'Barandas y balcones',
  escaleras: 'Escaleras',
  portones: 'Portones',
  puertas: 'Puertas',
  parrillas: 'Parrillas y frentes',
} as const

export type Category = keyof typeof categories
type Publication = 'pending' | 'authorized'
interface ImageVariant {
  src: string
  width: number
  height: number
}
export interface CatalogPhoto extends ImageVariant {
  alt: string
  large?: ImageVariant
  framing: 'contain'
  publication: Publication
}
export interface CatalogWork {
  id: string
  category: Category
  title: string
  description?: string
  details?: readonly { label: string; value: string }[]
  cover: CatalogPhoto
  photos: CatalogPhoto[]
  review: 'provisional' | 'confirmed'
  publication: Publication
}

// Importar únicamente derivados con permiso, en orden editorial de exhibición.
const commercialWorks: CatalogWork[] = []
export const publishedWorks = commercialWorks.filter(work =>
  work.review === 'confirmed' && work.publication === 'authorized' &&
  [work.cover, ...work.photos].every(photo => photo.publication === 'authorized'))
export const localReview = import.meta.env.LOCAL_CATALOG_REVIEW === true
export const catalogAvailable = localReview || publishedWorks.length > 0
