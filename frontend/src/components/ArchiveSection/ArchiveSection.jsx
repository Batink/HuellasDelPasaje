import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ArchiveCard from '../ArchiveCard/ArchiveCard.jsx'
import './ArchiveSection.css'

// Margen (px) para considerar que el carrusel ya llegó a un extremo.
const EDGE_TOLERANCE = 24

// Posición de cada carrusel, para encontrarlo igual al volver desde un archivo.
const savedPositions = new Map()

/** Glifo ">" de Bomber Urban (30 px) como vector: así queda centrado exacto, sin las métricas de la fuente. */
function ArrowIcon() {
  return (
    <svg viewBox="161 110 238 306" width="20" height="25.5" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M162 130C160 118 172 108 188 113C205 118 235 148 275 178C310 203 345 220 375 235C395 246 402 262 394 280C385 298 355 318 325 342C295 366 265 390 240 405C220 417 195 417 186 400C178 385 186 373 202 361C240 333 300 296 341 269C310 257 270 230 235 205C205 184 166 155 162 130Z" />
    </svg>
  )
}

/**
 * Carrusel horizontal de archivos.
 * El desplazamiento es nativo (táctil, rueda, teclado); las flechas avanzan las tarjetas
 * visibles y solo aparecen cuando queda contenido hacia ese lado. Los archivos se cargan por tandas al avanzar.
 */
function ArchiveCarousel({ title, titleId, items, hasMore, moreStatus, onLoadMore }) {
  const scrollerRef = useRef(null)
  const [canScroll, setCanScroll] = useState({ prev: false, next: false })

  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    scroller.scrollTo({ left: savedPositions.get(titleId) ?? 0, behavior: 'instant' })
    return () => savedPositions.set(titleId, scroller.scrollLeft)
  }, [titleId])

  useEffect(() => {
    const scroller = scrollerRef.current

    function update() {
      const max = scroller.scrollWidth - scroller.clientWidth
      const prev = scroller.scrollLeft > EDGE_TOLERANCE
      const next = scroller.scrollLeft < max - EDGE_TOLERANCE
      setCanScroll((current) =>
        current.prev === prev && current.next === next ? current : { prev, next },
      )
    }

    const observer = new ResizeObserver(update)
    observer.observe(scroller)
    scroller.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', update)
    }
  }, [items])

  // Pide la tanda siguiente cuando queda menos de una pantalla por recorrer.
  useEffect(() => {
    if (!hasMore || moreStatus !== 'idle') return
    const scroller = scrollerRef.current

    function loadNearEnd() {
      const remaining = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft
      if (remaining < scroller.clientWidth) onLoadMore()
    }

    loadNearEnd()
    scroller.addEventListener('scroll', loadNearEnd, { passive: true })
    return () => scroller.removeEventListener('scroll', loadNearEnd)
  })

  /** Avanza tantas tarjetas como se ven completas (4 en escritorio). */
  function scrollByPage(direction) {
    const scroller = scrollerRef.current
    const [first, second] = scroller.querySelectorAll('li')
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth
    const gap = step - first.offsetWidth
    const visibleWidth = scroller.clientWidth - 2 * first.offsetLeft
    // El 0,1 absorbe el redondeo a píxeles enteros.
    const visibleCards = Math.max(1, Math.floor((visibleWidth + gap) / step + 0.1))
    scroller.scrollBy({ left: direction * visibleCards * step })
  }

  function retry() {
    // El botón desaparece al reintentar: el foco pasa al carrusel para no perderse.
    scrollerRef.current.focus({ preventScroll: true })
    onLoadMore()
  }

  return (
    <div className="archive-section__carousel">
      <div
        ref={scrollerRef}
        className="archive-section__scroller"
        role="group"
        aria-labelledby={titleId}
        tabIndex={0}
      >
        <ul className="archive-section__list" role="list">
          {items.map((item) => (
            <li key={item.id} className="archive-section__item">
              <ArchiveCard
                slug={item.slug}
                imageSrc={item.imageSrc}
                tag={item.tag}
                date={item.date}
                title={item.title}
              />
            </li>
          ))}
          {moreStatus !== 'idle' && (
            <li className="archive-section__item">
              <div className="archive-section__end" role="status">
                {moreStatus === 'loading' ? (
                  <p>Cargando…</p>
                ) : (
                  <>
                    <p>No pudimos cargar más archivos.</p>
                    <button type="button" className="archive-section__more" onClick={retry}>
                      Reintentar
                    </button>
                  </>
                )}
              </div>
            </li>
          )}
        </ul>
      </div>

      <button
        type="button"
        className="archive-section__arrow archive-section__arrow--prev"
        aria-label={`${title}: anteriores`}
        hidden={!canScroll.prev}
        onClick={() => scrollByPage(-1)}
      >
        <ArrowIcon />
      </button>
      <button
        type="button"
        className="archive-section__arrow archive-section__arrow--next"
        aria-label={`${title}: siguientes`}
        hidden={!canScroll.next}
        onClick={() => scrollByPage(1)}
      >
        <ArrowIcon />
      </button>
    </div>
  )
}

/**
 * Sección de portada: encabezado y carrusel de archivos.
 * status: 'loading' | 'ready' | 'error'. moreStatus: 'idle' | 'loading' | 'error'.
 */
export default function ArchiveSection({
  id,
  title,
  theme,
  status,
  items,
  hasMore,
  moreStatus,
  onRetry,
  onLoadMore,
}) {
  const titleId = `${id}-titulo`

  return (
    <section
      id={id}
      className={`archive-section archive-section--${theme}`}
      aria-labelledby={titleId}
      aria-busy={status === 'loading'}
    >
      <div className="archive-section__header">
        <h2 id={titleId} className="archive-section__title">
          {title}
        </h2>
        <Link to={`/${id}`} className="archive-section__more" aria-label={`Mostrar más: ${title}`}>
          Mostrar más
        </Link>
      </div>

      {status === 'ready' && items.length > 0 ? (
        <ArchiveCarousel
          title={title}
          titleId={titleId}
          items={items}
          hasMore={hasMore}
          moreStatus={moreStatus}
          onLoadMore={onLoadMore}
        />
      ) : (
        <div className="archive-section__carousel">
          <div className="archive-section__message" role="status">
            {status === 'loading' && <p>Cargando archivos…</p>}
            {status === 'ready' && <p>Aún no hay archivos publicados en esta sección.</p>}
            {status === 'error' && (
              <>
                <p>No pudimos cargar estos archivos.</p>
                <button type="button" className="archive-section__more" onClick={onRetry}>
                  Reintentar
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
