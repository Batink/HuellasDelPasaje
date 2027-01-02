import { useRef } from 'react'
import BrowsePage from '../../components/BrowsePage/BrowsePage.jsx'
import FilterMenu from '../../components/FilterMenu/FilterMenu.jsx'
import PeriodRange from '../../components/PeriodRange/PeriodRange.jsx'
import SearchIcon from '../../components/icons/SearchIcon.jsx'
import characterUrl from '../../assets/images/huellas-lupa.webp'
import { FIRST_YEAR, LAST_YEAR } from '../../data/browseOptions.js'
import { useArchiveBrowser } from '../../hooks/useArchiveBrowser.js'
import './SearchPage.css'

/** Búsqueda avanzada: todos los archivos, con filtros por texto, tipo, subcategoría y período. */
export default function SearchPage() {
  const browser = useArchiveBrowser()
  const countRef = useRef(null)
  const { data, query, types, collections, from, to, hasPeriod, results, update, updatePeriod } = browser

  const listChips = (name, values, options) =>
    values.map((value) => ({
      id: `${name}-${value}`,
      label: options.find((option) => option.value === value)?.label ?? value,
      remove: () => update({ [name]: values.filter((item) => item !== value).join() }),
    }))

  const chips = [
    ...listChips('tipo', types, data.types),
    ...listChips('subcategoria', collections, data.collections),
    hasPeriod && {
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

  return (
    <BrowsePage
      browser={browser}
      title="Búsqueda avanzada"
      emptyText="No encontramos archivos con esos filtros. Prueba con otra palabra o quita alguno."
      illustration={<img className="search-page__character" src={characterUrl} alt="" width="848" height="924" />}
      filters={
        <>
          <FilterMenu
            className="search-page__type"
            label="Tipo de archivo"
            options={data.types}
            selected={types}
            multiple
            onChange={(values) => update({ tipo: values.join() })}
          />
          <FilterMenu
            className="search-page__collection"
            label="Subcategoría"
            options={data.collections}
            selected={collections}
            multiple
            onChange={(values) => update({ subcategoria: values.join() })}
          />
        </>
      }
    >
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
    </BrowsePage>
  )
}
