import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FIRST_YEAR, LAST_YEAR, SORT_OPTIONS, VIEWS } from '../data/browseOptions.js'
import { searchArchives } from '../utils/search.js'
import { useArchiveCards } from './useArchiveCards.js'
import { useSearchData } from './useSearchData.js'

/** Año de la URL, dentro del período del archivo. */
function readYear(text, fallback) {
  const year = Number.parseInt(text, 10)
  return Number.isNaN(year) ? fallback : Math.min(Math.max(year, FIRST_YEAR), LAST_YEAR)
}

const readList = (text) => (text ? text.split(',').filter(Boolean) : [])

/**
 * Lógica común de la búsqueda avanzada y las páginas de categoría y colección: filtros, orden, vista y página.
 * Todo vive en la URL: se puede compartir y sobrevive al recargar.
 * `fixed` ({ type } o { collection }) limita la página a ese tipo o colección e ignora el texto, el tipo
 * y la subcategoría de la URL.
 */
export function useArchiveBrowser(fixed) {
  const [params, setParams] = useSearchParams()
  const data = useSearchData()

  const query = (!fixed && params.get('q')) || ''
  const types = (fixed ? fixed.type : params.get('tipo')) ?? ''
  const collections = (fixed ? fixed.collection : params.get('subcategoria')) ?? ''
  const from = readYear(params.get('desde'), FIRST_YEAR)
  const to = Math.max(from, readYear(params.get('hasta'), LAST_YEAR))
  const sort = SORT_OPTIONS.find(({ value }) => value === params.get('orden')) ?? SORT_OPTIONS[0]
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
        newestFirst: sort.value === 'recientes',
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

  return {
    data,
    query,
    types: readList(types),
    collections: readList(collections),
    from,
    to,
    hasPeriod: from > FIRST_YEAR || to < LAST_YEAR,
    sort,
    view,
    results,
    page,
    pageCount,
    cards: cards.cards,
    status: data.status === 'ready' ? cards.status : data.status,
    retry: data.status === 'error' ? data.retry : cards.retry,
    update,
    updatePeriod: (start, end) =>
      update({ desde: start > FIRST_YEAR ? start : '', hasta: end < LAST_YEAR ? end : '' }),
  }
}
