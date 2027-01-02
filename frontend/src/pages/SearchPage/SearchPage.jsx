import { useMemo, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import ArchiveCard from '../../components/ArchiveCard/ArchiveCard.jsx'
import FilterMenu from '../../components/FilterMenu/FilterMenu.jsx'
import Pager from '../../components/Pager/Pager.jsx'
import PeriodRange from '../../components/PeriodRange/PeriodRange.jsx'
import ChevronIcon from '../../components/icons/ChevronIcon.jsx'
import SearchIcon from '../../components/icons/SearchIcon.jsx'
import characterUrl from '../../assets/images/huellas-lupa.webp'
import { useArchiveCards } from '../../hooks/useArchiveCards.js'
import { useSearchData } from '../../hooks/useSearchData.js'
import { searchArchives } from '../../utils/search.js'
import './SearchPage.css'

const FIRST_YEAR = 1984
const LAST_YEAR = 2008

const SORT_OPTIONS = [
  { value: 'antiguos', label: 'Antiguos primero' },
  { value: 'recientes', label: 'Recientes primero' },
]

// Líneas del ícono y tarjetas por página (tres filas completas) de cada vista.
const VIEWS = [
  { id: 'grande', label: 'Tarjetas grandes', lines: [18], pageSize: 12 },
  { id: 'compacta', label: 'Tarjetas pequeñas', lines: [12.5, 23.5], pageSize: 18 },
]

function GridIcon({ lines }) {
  const grid = lines.map((at) => `M${at} 2V34M2 ${at}H34`).join('')
  return (
    <svg viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true" focusable="false">
      <rect x="1.5" y="1.5" width="33" height="33" rx="6.5" />
      <path d={grid} />
    </svg>
  )
}

/** Año de la URL, dentro del período del archivo. */
function readYear(text, fallback) {
  const year = Number.parseInt(text, 10)
  return Number.isNaN(year) ? fallback : Math.min(Math.max(year, FIRST_YEAR), LAST_YEAR)
}

const readList = (text) => (text ? text.split(',').filter(Boolean) : [])

/** Búsqueda avanzada. Los filtros viven en la URL: se pueden compartir y sobreviven al recargar. */
export default function SearchPage() {
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const data = useSearchData()
  const resultsRef = useRef(null)
  const countRef = useRef(null)

  const query = params.get('q') ?? ''
  const types = params.get('tipo') ?? ''
  const collections = params.get('subcategoria') ?? ''
  const from = readYear(params.get('desde'), FIRST_YEAR)
  const to = Math.max(from, readYear(params.get('hasta'), LAST_YEAR))
  const sort = params.get('orden') === 'recientes' ? 'recientes' : 'antiguos'
  const view = VIEWS.find(({ id }) => id === params.get('vista')) ?? VIEWS[1]

  const results = useMemo(
    () =>
      searchArchives(data.index, {
        query,
        types: readList(types),
        collections: readList(collections),
        // El período completo no filtra: así no se pierden archivos sin año.
        from: from > FIRST_YEAR ? from : null,
        to: to < LAST_YEAR ? to : null,
        newestFirst: sort === 'recientes',
      }),
    [data.index, query, types, collections, from, to, sort],
  )

  const pageCount = Math.max(1, Math.ceil(results.length / view.pageSize))
  const page = Math.min(Math.max(1, Number.parseInt(params.get('pagina'), 10) || 1), pageCount)
  const pageIds = results.slice((page - 1) * view.pageSize, page * view.pageSize).map(({ id }) => id)
  const cards = useArchiveCards(pageIds)

  /** Cambia parámetros de la URL; los vacíos se quitan. Salvo al paginar, vuelve a la primera página. */
  function update(changes) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        for (const [name, value] of Object.entries({ pagina: '', ...changes })) {
          if (value) next.set(name, value)
          else next.delete(name)
        }
        return next
      },
      { replace: true },
    )
  }

  const updatePeriod = (start, end) =>
    update({ desde: start > FIRST_YEAR ? start : '', hasta: end < LAST_YEAR ? end : '' })

  const listChips = (name, text, options) =>
    readList(text).map((value, _, list) => ({
      id: `${name}-${value}`,
      label: options.find((option) => option.value === value)?.label ?? value,
      remove: () => update({ [name]: list.filter((item) => item !== value).join() }),
    }))

  const chips = [
    ...listChips('tipo', types, data.types),
    ...listChips('subcategoria', collections, data.collections),
    (from > FIRST_YEAR || to < LAST_YEAR) && {
      id: 'periodo',
      label: `${from} - ${to}`,
      remove: () => updatePeriod(FIRST_YEAR, LAST_YEAR),
    },
    query.trim() && { id: 'texto', label: `“${query.trim()}”`, remove: () => update({ q: '' }) },
  ].filter(Boolean)

  function removeChip(remove) {
    remove()
    // El botón desaparece: el foco pasa al total de resultados para no perderse.
    countRef.current.focus({ preventScroll: true })
  }

  function goBack() {
    // idx lo guarda React Router: 0 significa que se entró directo a esta página.
    if (window.history.state?.idx > 0) navigate(-1)
    else navigate('/')
  }

  function changePage(target) {
    update({ pagina: target > 1 ? target : '' })
    resultsRef.current.scrollIntoView()
  }

  const status = data.status === 'ready' ? cards.status : data.status
  const isEmpty = data.status === 'ready' && results.length === 0

  return (
    <div className="search-page">
      <title>Búsqueda avanzada — Huellas del Pasaje</title>

      <div className="search-page__top">
        <h1 className="search-page__title">Búsqueda avanzada</h1>

        <div className="search-page__controls">
          <button type="button" className="search-page__back" onClick={goBack}>
            <ChevronIcon direction="left" />
            Volver
          </button>
          <FilterMenu
            className="search-page__type"
            label="Tipo de archivo"
            options={data.types}
            selected={readList(types)}
            multiple
            onChange={(values) => update({ tipo: values.join() })}
          />
          <FilterMenu
            className="search-page__collection"
            label="Subcategoría"
            options={data.collections}
            selected={readList(collections)}
            multiple
            onChange={(values) => update({ subcategoria: values.join() })}
          />
          <FilterMenu
            className="search-page__sort"
            label={SORT_OPTIONS.find(({ value }) => value === sort).label}
            legend="Orden"
            options={SORT_OPTIONS}
            selected={[sort]}
            onChange={([value]) => update({ orden: value === 'antiguos' ? '' : value })}
          />
          <div className="search-page__views" role="group" aria-label="Tamaño de las tarjetas">
            {VIEWS.map(({ id, label, lines }) => (
              <button
                key={id}
                type="button"
                className="search-page__view"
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

        <div className="search-page__panels">
          <PeriodRange min={FIRST_YEAR} max={LAST_YEAR} from={from} to={to} onChange={updatePeriod} />

          <div className="search-page__summary">
            <form className="search-page__search" role="search" onSubmit={(event) => event.preventDefault()}>
              <SearchIcon />
              <input
                type="search"
                aria-label="Nombre de un rapero, evento o lugar"
                placeholder="Escribe el nombre de un rapero, evento o lugar...."
                autoComplete="off"
                value={query}
                onChange={(event) => update({ q: event.target.value })}
              />
            </form>

            <ul className="search-page__chips" role="list" aria-label="Filtros aplicados">
              {chips.length === 0 && <li className="search-page__chip">Sin filtros aplicados</li>}
              {chips.map(({ id, label, remove }) => (
                <li key={id}>
                  <button
                    type="button"
                    className="search-page__chip"
                    aria-label={`Quitar filtro: ${label}`}
                    onClick={() => removeChip(remove)}
                  >
                    {label}
                    <span className="search-page__chip-x" aria-hidden="true">
                      ×
                    </span>
                  </button>
                </li>
              ))}
              {chips.length > 1 && (
                <li>
                  <button
                    type="button"
                    className="search-page__clear"
                    onClick={() =>
                      removeChip(() => update({ q: '', tipo: '', subcategoria: '', desde: '', hasta: '' }))
                    }
                  >
                    Quitar todos
                  </button>
                </li>
              )}
            </ul>

            <p ref={countRef} className="search-page__count" role="status" tabIndex={-1}>
              {data.status === 'ready' && `Mostrando ${results.length} de ${data.index.length} archivos.`}
              {data.status === 'loading' && 'Cargando archivos…'}
            </p>
          </div>
        </div>

        <img className="search-page__character" src={characterUrl} alt="" width="848" height="924" />
      </div>

      <section ref={resultsRef} className="search-page__results" aria-label="Resultados" aria-busy={status === 'loading'}>
        {status === 'error' && (
          <div className="search-page__message" role="alert">
            <p>No pudimos cargar los archivos.</p>
            <button
              type="button"
              className="search-page__retry"
              onClick={data.status === 'error' ? data.retry : cards.retry}
            >
              Reintentar
            </button>
          </div>
        )}
        {isEmpty && (
          <div className="search-page__message">
            <p>No encontramos archivos con esos filtros. Prueba con otra palabra o quita alguno.</p>
          </div>
        )}
        {status === 'loading' && cards.cards.length === 0 && (
          <div className="search-page__message">
            <p>Cargando archivos…</p>
          </div>
        )}
        {status !== 'error' && !isEmpty && cards.cards.length > 0 && (
          <ul className={`search-page__grid search-page__grid--${view.id}`} role="list">
            {cards.cards.map(({ id, imageSrc, tag, date, title }) => (
              <li key={id}>
                <ArchiveCard imageSrc={imageSrc} tag={tag} date={date} title={title} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {pageCount > 1 && <Pager page={page} pageCount={pageCount} onChange={changePage} />}
    </div>
  )
}
