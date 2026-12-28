import { useState, type ReactNode } from 'react'
import { PhotoViewer } from './PhotoViewer'
import { responsivePhoto, type ProjectPhoto } from '../data/projects'
import { Arrow } from './Layout'

interface GalleryProps {
  cover: ProjectPhoto
  photos: readonly ProjectPhoto[]
  children: ReactNode
}

export function Gallery({ cover, photos, children }: GalleryProps) {
  const [selection, setSelection] = useState<{ index: number; button: HTMLButtonElement } | null>(null)
  const images = [cover, ...photos.filter(photo => photo.src !== cover.src)]
  const canNavigate = images.length > 1
  const pair = images.length === 2 && !children
  const full = 'min(100vw - 44px, 91.2vw, 1140px)'
  const half = '(max-width: 720px) ' + full + ', min(45.6vw - 10px, 560px)'
  const hasPanorama = images.some(item => item.width > item.height * 3)
  const thumb = images.length > 3 && !hasPanorama ? '(max-width: 720px) ' + full + ', min(30vw, 367px)' : half

  function openImage(index: number, button: HTMLButtonElement) {
    setSelection({ index, button })
  }

  return <div className={pair ? 'detail-pair' : 'detail-photos'}>
    <figure className="detail-cover">
      <img src={cover.src} alt={cover.alt} width={cover.width} height={cover.height} fetchPriority="high"
        {...responsivePhoto(cover, pair ? half : full)}
        style={{ objectPosition: cover.focalPoint, aspectRatio: pair ? cover.width + ' / ' + cover.height : undefined }} />
      <figcaption>
        {cover.caption ? <p>{cover.caption}</p> : null}
        <button type="button" className="detail-photo-trigger" aria-haspopup="dialog"
          onClick={event => openImage(0, event.currentTarget)}>Ampliar imagen <Arrow direction="up" /></button>
      </figcaption>
    </figure>

    {children}

    {canNavigate ? <section className="detail-gallery" aria-labelledby="project-gallery-title">
      <h2 data-reveal={!pair || undefined} id="project-gallery-title" className={pair ? 'sr-only' : undefined}>Galería fotográfica</h2>
      <div className="detail-gallery-grid">{images.slice(1).map((item, index) => {
        const panorama = item.width > item.height * 3
        return <figure data-reveal key={item.src} className={panorama ? 'panorama' : undefined}>
          <button type="button" className="detail-gallery-thumb" aria-haspopup="dialog" aria-label={'Ampliar imagen. ' + item.alt}
            onClick={event => openImage(index + 1, event.currentTarget)}>
            <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy"
              {...responsivePhoto(item, 'auto, ' + (panorama ? full : thumb))}
              style={{ objectPosition: item.focalPoint }} />
            <span aria-hidden="true"><Arrow direction="up" /></span>
          </button>
          {item.caption ? <figcaption>{item.caption}</figcaption> : null}
        </figure>
      })}</div>
    </section> : null}

    {selection && <PhotoViewer images={images} initialIndex={selection.index} trigger={selection.button}
      onClose={() => setSelection(null)} />}
  </div>
}
