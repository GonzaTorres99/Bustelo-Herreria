import type { CatalogWork, Category } from './catalog'

interface Specialty {
  category: Category
  coverId: string
  description: string
  portrait?: boolean
}

export const specialties: readonly Specialty[] = [
  { category: 'escaleras', coverId: 'escalera-01', portrait: true, description: 'Escaleras metálicas para interiores y exteriores.' },
  { category: 'barandas', coverId: 'baranda-01', description: 'Pasamanos y protecciones para balcones y desniveles.' },
  { category: 'portones', coverId: 'porton-01', description: 'Portones a medida para accesos vehiculares.' },
  { category: 'puertas', coverId: 'puerta-01', portrait: true, description: 'Puertas metálicas para accesos peatonales.' },
  { category: 'parrillas', coverId: 'parrilla-01', description: 'Parrillas y frentes metálicos a medida.' },
]

export function representative(works: CatalogWork[], category: Category) {
  const coverId = specialties.find(item => item.category === category)?.coverId
  return works.find(work => work.category === category && work.id === coverId)
    ?? works.find(work => work.category === category)
}
