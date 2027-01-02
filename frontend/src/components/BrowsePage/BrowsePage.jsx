import { useRef } from 'react'
import ArchiveCard from '../ArchiveCard/ArchiveCard.jsx'
import BackButton from '../BackButton/BackButton.jsx'
import FilterMenu from '../FilterMenu/FilterMenu.jsx'
import Pager from '../Pager/Pager.jsx'
import { SORT_OPTIONS, VIEWS } from '../../data/browseOptions.js'
import './BrowsePage.css'

function GridIcon({ lines }) {
  const grid = lines.map((at) => `M${at} 2V34M2 ${at}H34`).join('')
  return (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="33" height="33" rx="6.5" />
      <path d={grid} />
    </svg>
  )
}

/**
 * Estructura común de la búsqueda avanzada y las páginas de categoría: título, controles, resultados y páginas.
 * `browser` viene de useArchiveBrowser. `illustration` acompaña al título, `filters` son menús adicionales
 * y `children` los recuadros bajo los controles.
 */
export default function BrowsePage({ browser, title, illustration, filters, emptyText, children }) {
  const resultsRef = useRef(null)
  const { data, results, cards, status, sort, view, page, pageCount, update, retry } = browser
  const isEmpty = data.status === 'ready' && results.length === 0

  function changePage(target) {
    update({ pagina: target > 1 ? target : '' })
    resultsRef.current.scrollIntoView()
  }

  return (
    <div className="browse-page">
      <title>{`${title} — Huellas del Pasaje`}</title>

      <div className="browse-page__top">
        <h1 className="browse-page__title">{title}</h1>
        {illustration}

        <div className="browse-page__controls">
          <BackButton />
          {filters}
          <FilterMenu
            className="browse-page__sort"
            label={sort.label}
            legend="Orden"
            options={SORT_OPTIONS}
            selected={[sort.value]}
            onChange={([value]) => update({ orden: value === SORT_OPTIONS[0].value ? '' : value })}
          />
          <div className="browse-page__views" role="group" aria-label="Tamaño de las tarjetas">
            {VIEWS.map(({ id, label, lines }) => (
              <button
                key={id}
                type="button"
                className="browse-page__view"
                aria-label={label}
                title={label}
                aria-pressed={id === view.id}
                onClick={() => update({ vista: id === 'compacta' ? '' : id })}
              >
                <GridIcon lines={lines} />
              </button>
            ))}
          </div>
        </div>

        {children}
      </div>

      <section ref={resultsRef} className="browse-page__results" aria-label="Resultados" aria-busy={status === 'loading'}>
        {status === 'error' && (
          <div className="browse-page__message" role="alert">
            <p>No pudimos cargar los archivos.</p>
            <button type="button" className="browse-page__retry" onClick={retry}>
              Reintentar
            </button>
          </div>
        )}
        {isEmpty && (
          <div className="browse-page__message">
            <p>{emptyText}</p>
          </div>
        )}
        {status === 'loading' && cards.length === 0 && (
          <div className="browse-page__message">
            <p>Cargando archivos…</p>
          </div>
        )}
        {status !== 'error' && !isEmpty && cards.length > 0 && (
          <ul className={`browse-page__grid browse-page__grid--${view.id}`} role="list">
            {cards.map(({ id, slug, imageSrc, tag, date, title: name }) => (
              <li key={id}>
                <ArchiveCard slug={slug} imageSrc={imageSrc} tag={tag} date={date} title={name} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {pageCount > 1 && <Pager page={page} pageCount={pageCount} onChange={changePage} />}
    </div>
  )
}
