import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Arrow } from './Layout'

interface ViewerPhoto {
  src: string
  alt: string
  width: number
  height: number
  caption?: string
  large?: { src: string; width: number; height: number }
}

interface ViewerProps {
  images: readonly ViewerPhoto[]
  initialIndex: number
  trigger: HTMLButtonElement
  onClose: () => void
  title?: string
  category?: string
  action?: ReactNode
}

export function PhotoViewer({ images, initialIndex, trigger, onClose, title, category, action }: ViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(initialIndex)
  const photo = images[index]
  const variant = photo.large ?? photo
  const canNavigate = images.length > 1
  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => {
      element.close()
      trigger.focus({ preventScroll: true })
    }
  }, [trigger])

  function move(step: number) {
    setIndex(current => (current + step + images.length) % images.length)
  }

  return <dialog className="project-viewer" ref={dialog} aria-label={title ?? 'Visor de fotografías'}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}
    onKeyDown={event => {
      if (!canNavigate || (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft')) return
      event.preventDefault()
      move(event.key === 'ArrowRight' ? 1 : -1)
    }}>
    <div className="project-viewer-panel">
      <div className="project-viewer-toolbar">
        <div>{category && <p className="viewer-category">{category}</p>}
          {title && <h2 className="viewer-title">{title}</h2>}</div>
        <button type="button" className="detail-photo-trigger" autoFocus onClick={onClose}>
          Cerrar <span aria-hidden="true">×</span>
        </button>
      </div>
      <figure>
        <div className="project-viewer-image">
          <img src={variant.src} alt={photo.alt} width={variant.width} height={variant.height} />
        </div>
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>
      {canNavigate && <div className="project-viewer-controls">
        <button type="button" className="detail-photo-trigger" onClick={() => move(-1)}><Arrow direction="left" /> Anterior</button>
        <p role="status" className="micro">{index + 1} / {images.length}<span className="sr-only"> {photo.alt}</span></p>
        <button type="button" className="detail-photo-trigger" onClick={() => move(1)}>Siguiente <Arrow /></button>
      </div>}
      {action}
    </div>
  </dialog>
}
