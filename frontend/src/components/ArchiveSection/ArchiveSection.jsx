import { useEffect, useRef, useState } from 'react'
import ArchiveCard from '../ArchiveCard/ArchiveCard.jsx'
import './ArchiveSection.css'

// Margen (px) para considerar que el carrusel ya llegó a un extremo.
const EDGE_TOLERANCE = 24

/** Glifo ">" de Bomber Urban (30 px) como vector: así queda centrado exacto, sin las métricas de la fuente. */
function ArrowIcon() {
  return (
    <svg viewBox="161 110 238 306" width="20" height="25.5" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M162 130C160 118 172 108 188 113C205 118 235 148 275 178C310 203 345 220 375 235C395 246 402 262 394 280C385 298 355 318 325 342C295 366 265 390 240 405C220 417 195 417 186 400C178 385 186 373 202 361C240 333 300 296 341 269C310 257 270 230 235 205C205 184 166 155 162 130Z" />
    </svg>
  )
}

/**
 * Sección de portada con un carrusel horizontal de archivos.
 * El desplazamiento es nativo (táctil, rueda, teclado); las flechas avanzan una tarjeta
 * y solo aparecen cuando queda contenido hacia ese lado.
 */
export default function ArchiveSection({ id, title, tag, theme, items }) {
  const scrollerRef = useRef(null)
  const [canScroll, setCanScroll] = useState({ prev: false, next: false })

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

  function scrollByCard(direction) {
    const [first, second] = scrollerRef.current.querySelectorAll('li')
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth
    scrollerRef.current.scrollBy({ left: direction * step })
  }

  const titleId = `${id}-titulo`

  return (
    <section id={id} className={`archive-section archive-section--${theme}`} aria-labelledby={titleId}>
      <div className="archive-section__header">
        <h2 id={titleId} className="archive-section__title">
          {title}
        </h2>
        {/* TODO: llevar a la página de la sección cuando exista. */}
        <button type="button" className="archive-section__more" aria-label={`Mostrar más: ${title}`}>
          Mostrar más
        </button>
      </div>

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
                  imageSrc={item.imageSrc}
                  tag={tag}
                  date={item.date}
                  description={item.description}
                />
              </li>
            ))}
            <li className="archive-section__item">
              {/* TODO: mismo destino que el botón "Mostrar más" del encabezado. */}
              <button type="button" className="archive-section__end" aria-label={`Mostrar más: ${title}`}>
                Mostrar más
              </button>
            </li>
          </ul>
        </div>

        <button
          type="button"
          className="archive-section__arrow archive-section__arrow--prev"
          aria-label={`${title}: anteriores`}
          hidden={!canScroll.prev}
          onClick={() => scrollByCard(-1)}
        >
          <ArrowIcon />
        </button>
        <button
          type="button"
          className="archive-section__arrow archive-section__arrow--next"
          aria-label={`${title}: siguientes`}
          hidden={!canScroll.next}
          onClick={() => scrollByCard(1)}
        >
          <ArrowIcon />
        </button>
      </div>
    </section>
  )
}
