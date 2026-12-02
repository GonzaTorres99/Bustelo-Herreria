import { useEffect, useState } from 'react'
import { catalogReviewUrl, publishedWorks, type CatalogWork } from './catalog'

type CatalogData = { works: CatalogWork[]; status: 'loading' | 'ready' | 'error' }
const initial: CatalogData = { works: publishedWorks, status: catalogReviewUrl ? 'loading' : 'ready' }
let cached: CatalogData = initial
let pending: Promise<CatalogData> | undefined

async function loadReview(): Promise<CatalogData> {
  const response = await fetch(catalogReviewUrl)
  if (!response.ok) throw new Error('Catálogo local no disponible')
  const review: CatalogWork[] = await response.json()
  const publishedIds = new Set(publishedWorks.map(work => work.id))
  return { works: [...publishedWorks, ...review.filter(work => !publishedIds.has(work.id))], status: 'ready' }
}

export function useCatalogWorks() {
  const [data, setData] = useState(() => cached)
  useEffect(() => {
    if (!catalogReviewUrl) return
    if (cached.status === 'ready') {
      setData(cached)
      return
    }
    let mounted = true
    pending ??= loadReview().then(result => (cached = result)).finally(() => { pending = undefined })
    pending.then(result => { if (mounted) setData(result) }, () => {
      if (mounted) setData({ works: publishedWorks, status: 'error' })
    })
    return () => { mounted = false }
  }, [])
  return data
}
