export interface ProjectPhoto {
  id?: string
  large?: { src: string; width: number; height: number }
  src: string
  alt: string
  caption?: string
  focalPoint?: string
  width: number
  height: number
  rightsConfirmed: boolean
}

export interface Project {
  contentStatus: 'provisional' | 'confirmed'
  alternateCover?: ProjectPhoto
  provisionalCover?: boolean
  slug: string
  name: string
  title?: string
  category: string
  location?: string
  overallPeriod?: string
  summary: string
  description?: string
  busteloScope: string | null
  scopeNote?: string
  busteloDetails?: {
    solutions?: string
    materials?: string
    technicalNotes?: string
  }
  roleVerified: boolean
  published: boolean
  cover: ProjectPhoto
  gallery: ProjectPhoto[]
  source?: string
}

// El slug es también el identificador estable de la ficha.
type ReviewPhotos = Required<Pick<Project, 'slug' | 'name' | 'cover' | 'alternateCover' | 'provisionalCover' | 'gallery'>>
declare const __LOCAL_PROJECTS__: ReviewPhotos[]

export function responsivePhoto(photo: ProjectPhoto, sizes: string) {
  const { large } = photo
  return large ? { srcSet: photo.src + ' ' + photo.width + 'w, ' + large.src + ' ' + large.width + 'w', sizes } : {}
}

const stationPhoto: ProjectPhoto = {
  src: '/images/proyectos/estacion-la-plata/referencia-interior-01.jpg',
  alt: 'Interior de la Estación La Plata con la cubierta metálica sobre los andenes.',
  caption: 'Vista de la nave central. Referencia interna con autoría y permiso de publicación pendientes.',
  focalPoint: 'center 79%',
  width: 887,
  height: 591,
  rightsConfirmed: false,
}

const stationDraft: Project = {
  contentStatus: 'provisional',
  slug: 'estacion-la-plata',
  name: 'Estación La Plata',
  title: 'Renovación de la cubierta',
  category: 'Infraestructura ferroviaria',
  location: 'La Plata, Buenos Aires',
  overallPeriod: '2021–2022',
  summary: 'Restauración de la cubierta histórica de la nave principal de la línea Roca.',
  description: 'La terminal platense, inaugurada en 1906, recuperó la cubierta de su nave principal en noviembre de 2022. La obra integral incluyó la reparación de la estructura metálica y la renovación de sectores de chapa y vidrio. Los trabajos se organizaron por etapas para mantener el servicio ferroviario.',
  busteloScope: null,
  scopeNote: 'El alcance de los trabajos de Bustelo Herrería está pendiente de validación documental.',
  roleVerified: false,
  published: false,
  cover: stationPhoto,
  gallery: [stationPhoto],
  source: 'https://www.argentina.gob.ar/noticias/por-primera-vez-en-mas-de-100-anos-se-renovaron-los-techos-de-la-estacion-la-plata-de-la',
}

// Incorporar aquí las fichas listas para comercialización, con sus fotos importadas de src/assets.
const editorialProjects: Project[] = []
const reviewMode = import.meta.env.DEV || import.meta.env.MODE === 'revision' || import.meta.env.MODE === 'revision-cliente'

// Para comparar CM-05 con CM-07, activar la alternativa de Ciencias Médicas aquí.
const alternateCovers = new Set<string>([
  // 'ciencias-medicas',
])

// En desarrollo, Vite entrega solo las fichas y variantes seleccionadas, sin los originales.
// Los datos históricos de la estación corresponden a la obra integral (ver brief).
// Las categorías y descripciones siguientes son provisionales y se basan en lo visible.
function reviewProjects(photos: ReviewPhotos[]): Project[] {
  const copy: Record<string, Pick<Project, 'category' | 'summary' | 'description' | 'source' | 'location' | 'overallPeriod'>> = {
    'estacion-la-plata': {
      category: stationDraft.category, location: stationDraft.location, overallPeriod: stationDraft.overallPeriod,
      source: stationDraft.source,
      summary: 'La cubierta de la nave principal de la línea Roca combina arcos metálicos y franjas de vidrio sobre los andenes.',
      description: 'La terminal platense, inaugurada en 1906, recuperó la cubierta de su nave principal en 2022. La restauración se organizó por etapas para mantener el servicio ferroviario.',
    },
    psicologia: {
      category: 'Pérgolas y circulaciones',
      summary: 'Una sucesión de pérgolas de malla acompaña la rampa y el recorrido entre los pabellones de la facultad.',
    },
    'plaza-san-martin': {
      category: 'Herrería ornamental',
      summary: 'Las barandas curvas siguen la escalera del templete. Sobre las columnas, un alero ondulado rodea la estructura.',
    },
    'marquesina-estacion-servicio': {
      category: 'Estación de servicio',
      summary: 'La marquesina se extiende sobre los surtidores. Las vistas desde la vereda muestran el perfil de la cubierta y sus apoyos.',
    },
    'ciencias-medicas': {
      category: 'Pabellón y accesos',
      summary: 'El frente vidriado del pabellón se abre hacia la terraza. Una rampa con barandas a dos alturas bordea el jardín.',
    },
    'frente-edificio-51': {
      category: 'Acceso a edificio',
      summary: 'Un alero iluminado recorre la planta baja y reúne el ingreso vidriado y el acceso vehicular.',
    },
    sidemet: {
      category: 'Frente industrial',
      summary: 'El portón de varios paños ocupa el centro del frente azul. Desde la esquina se distinguen la malla lateral y los pliegues de la chapa.',
    },
  }
  return Object.entries(copy).flatMap(([slug, text]) => {
    const media = photos.find(item => item.slug === slug)
    if (!media) return []
    const swap = alternateCovers.has(slug)
    return [{
      ...media, ...text, contentStatus: 'provisional' as const,
      cover: swap ? media.alternateCover : media.cover,
      alternateCover: swap ? media.cover : media.alternateCover,
      gallery: swap ? media.gallery.map(photo => photo.id === media.alternateCover.id ? media.cover : photo) : media.gallery,
      busteloScope: null, roleVerified: false, published: false,
    }]
  })
}

const local = __LOCAL_PROJECTS__.length ? reviewProjects(__LOCAL_PROJECTS__) : []
const projects = local.length ? local : reviewMode ? [...editorialProjects, stationDraft] : editorialProjects

export function readyForPublication(project: Project) {
  return project.contentStatus === 'confirmed' && project.published && project.roleVerified && Boolean(project.busteloScope?.trim())
    && project.cover.rightsConfirmed && project.gallery.every(photo => photo.rightsConfirmed)
}

export const visibleProjects = projects.filter(project => reviewMode || readyForPublication(project))
