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
  const swipe = useRef<{ x: number; y: number } | null>(null)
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

  function endSwipe(event: React.TouchEvent<HTMLDivElement>) {
    const start = swipe.current
    swipe.current = null
    if (!start || event.touches.length || (window.visualViewport?.scale ?? 1) > 1) return
    const { clientX, clientY } = event.changedTouches[0]
    const dx = clientX - start.x
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(clientY - start.y) * 1.6) {
      move(dx < 0 ? 1 : -1)
    }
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
        <div className="project-viewer-image"
          onTouchStart={event => {
            const { clientX: x, clientY: y } = event.touches[0]
            // Respetar los bordes de navegación, el zoom y los gestos con varios dedos.
            swipe.current = canNavigate && event.touches.length === 1 && x > 28 && x < window.innerWidth - 28
              ? { x, y } : null
          }}
          onTouchCancel={() => { swipe.current = null }}
          onTouchEnd={endSwipe}>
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
