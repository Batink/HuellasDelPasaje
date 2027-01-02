import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './ImageViewer.css'

/**
 * Imagen completa dentro de un marco. `zoom` 1 la ajusta al marco; con más zoom se recorre
 * arrastrando, con la rueda, con el dedo o con las flechas del teclado.
 */
export default function ImageViewer({ image, alt, zoom }) {
  const frameRef = useRef(null)
  const dragRef = useRef(null)
  const previousZoomRef = useRef(zoom)
  const [frame, setFrame] = useState(null)
  const [isFullReady, setIsFullReady] = useState(false)
  const isZoomed = zoom > 1

  useLayoutEffect(() => {
    const element = frameRef.current
    const measure = () => setFrame({ width: element.clientWidth, height: element.clientHeight })
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  // El original puede pesar varios MB: se pide recién al ampliar y reemplaza a la versión liviana cuando llega.
  useEffect(() => {
    if (!isZoomed || isFullReady) return
    const loader = new Image()
    loader.onload = () => setIsFullReady(true)
    loader.src = image.fullSrc
    return () => {
      loader.onload = null
    }
  }, [isZoomed, isFullReady, image.fullSrc])

  // Al cambiar el zoom, el punto del centro sigue en el centro.
  useLayoutEffect(() => {
    const element = frameRef.current
    const factor = zoom / previousZoomRef.current
    previousZoomRef.current = zoom
    if (factor === 1) return
    element.scrollLeft = (element.scrollLeft + element.clientWidth / 2) * factor - element.clientWidth / 2
    element.scrollTop = (element.scrollTop + element.clientHeight / 2) * factor - element.clientHeight / 2
  }, [zoom])

  // Con el dedo basta el desplazamiento nativo; el arrastre es para el mouse.
  function startDrag(event) {
    if (!isZoomed || event.pointerType !== 'mouse' || event.button !== 0) return
    const element = frameRef.current
    element.setPointerCapture(event.pointerId)
    dragRef.current = { x: event.clientX + element.scrollLeft, y: event.clientY + element.scrollTop }
  }

  function drag(event) {
    if (!dragRef.current) return
    frameRef.current.scrollLeft = dragRef.current.x - event.clientX
    frameRef.current.scrollTop = dragRef.current.y - event.clientY
  }

  function endDrag() {
    dragRef.current = null
  }

  const ratio = image.width / image.height
  const width = frame && Math.min(frame.width, frame.height * ratio) * zoom

  return (
    <div
      ref={frameRef}
      className={`image-viewer${isZoomed ? ' is-zoomed' : ''}`}
      {...(isZoomed && { tabIndex: 0, role: 'group', 'aria-label': 'Imagen ampliada: usa las flechas para recorrerla' })}
      onPointerDown={startDrag}
      onPointerMove={drag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {frame && (
        <img
          className="image-viewer__image"
          src={isFullReady ? image.fullSrc : image.src}
          alt={alt}
          width={image.width}
          height={image.height}
          style={{ width, height: width / ratio }}
          draggable={false}
        />
      )}
    </div>
  )
}
