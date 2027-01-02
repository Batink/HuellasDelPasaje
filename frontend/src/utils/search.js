/** Minúsculas y sin tildes: "Peñalolén" y "penalolen" se consideran iguales. */
export function normalizeText(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

/** Compara dos números en el sentido pedido; los desconocidos (null) van siempre al final. */
function compareKnownFirst(a, b, direction) {
  if (a === null || b === null) return (a === null) - (b === null)
  return (a - b) * direction
}

/** Por fecha. Si falta el mes o el día, el archivo va después de los de su mismo año o mes. */
const byDate = (direction) => (a, b) =>
  compareKnownFirst(a.year, b.year, direction) ||
  compareKnownFirst(a.month, b.month, direction) ||
  compareKnownFirst(a.day, b.day, direction) ||
  a.title.localeCompare(b.title, 'es')

/**
 * Filtra y ordena el índice de archivos. Dentro de un mismo filtro basta con que coincida
 * una opción; entre filtros distintos deben cumplirse todos. El texto busca todas las palabras.
 */
export function searchArchives(index, { query, types, collections, from, to, newestFirst }) {
  const words = normalizeText(query).split(/\s+/).filter(Boolean)
  const found = index.filter(
    (archive) =>
      (!types.length || types.includes(archive.type)) &&
      (!collections.length || collections.some((slug) => archive.collections.includes(slug))) &&
      (from === null || archive.year >= from) &&
      (to === null || archive.year <= to) &&
      words.every((word) => archive.searchText.includes(word)),
  )
  return found.sort(byDate(newestFirst ? -1 : 1))
}
