import { shuffleRotating } from '../utils/rotation.js'
import { normalizeText } from '../utils/search.js'

const STRAPI_URL = (import.meta.env.VITE_STRAPI_URL ?? 'http://127.0.0.1:1337').replace(/\/$/, '')

// Cada cuánto cambia la selección de la portada.
const ROTATION_MS = 24 * 60 * 60 * 1000 // 1 día

// Chile va 3 horas detrás de UTC en horario de verano (4 en invierno): así el día cambia cerca de su medianoche.
const CHILE_OFFSET_MS = 3 * 60 * 60 * 1000

/** Muestra solo lo que se conoce: "16/06/1990", "06/1990" o "1990". */
function formatDate({ dia_origen: day, mes_origen: month, anio_origen: year }) {
  const twoDigits = (number) => String(number).padStart(2, '0')
  return [month && day && twoDigits(day), month && twoDigits(month), year].filter(Boolean).join('/')
}

const toAbsoluteUrl = (url) => url && new URL(url, STRAPI_URL).href

function toArchive(entry) {
  // La primera imagen es la principal. `tarjeta` es la versión WebP liviana que genera el backend.
  const image = entry.imagenes?.[0]
  const url = image?.formats?.tarjeta?.url ?? image?.url
  return {
    id: entry.documentId,
    slug: entry.slug,
    title: entry.nombre,
    date: formatDate(entry),
    tag: entry.tipo?.etiqueta,
    imageSrc: toAbsoluteUrl(url),
  }
}

async function request(resource, params, signal) {
  const response = await fetch(`${STRAPI_URL}/api/${resource}?${new URLSearchParams(params)}`, { signal })
  if (!response.ok) throw new Error(`Strapi respondió ${response.status}`)
  return response.json()
}

const requestArchives = (params, signal) => request('archivos', params, signal)

function toIndexEntry(entry) {
  return {
    id: entry.documentId,
    title: entry.nombre,
    year: entry.anio_origen,
    month: entry.mes_origen,
    day: entry.dia_origen,
    type: entry.tipo?.slug,
    collections: entry.colecciones.map(({ slug }) => slug),
    searchText: normalizeText([entry.nombre, entry.descripcion, entry.lugar].filter(Boolean).join(' ')),
  }
}

/** Datos mínimos de todos los archivos, para buscar y filtrar en el navegador. */
async function fetchArchiveIndex(signal) {
  const fetchPage = (page) =>
    requestArchives(
      {
        'fields[0]': 'nombre',
        'fields[1]': 'descripcion',
        'fields[2]': 'lugar',
        'fields[3]': 'anio_origen',
        'fields[4]': 'mes_origen',
        'fields[5]': 'dia_origen',
        'populate[tipo][fields][0]': 'slug',
        'populate[colecciones][fields][0]': 'slug',
        sort: 'id',
        'pagination[page]': page,
        'pagination[pageSize]': 100, // el máximo de Strapi
      },
      signal,
    )
  const first = await fetchPage(1)
  const { pageCount } = first.meta.pagination
  const others = await Promise.all(Array.from({ length: Math.max(0, pageCount - 1) }, (_, i) => fetchPage(i + 2)))
  return [first, ...others].flatMap(({ data }) => data.map(toIndexEntry))
}

/** Opciones de un filtro: `{ value, label }`, en el orden definido en Strapi. */
async function fetchOptions(resource, signal) {
  const params = { 'fields[0]': 'nombre', 'fields[1]': 'slug', sort: 'orden', 'pagination[pageSize]': 100 }
  const { data } = await request(resource, params, signal)
  return data.map(({ nombre, slug }) => ({ value: slug, label: nombre }))
}

/** Todo lo que necesita la búsqueda avanzada. */
export async function fetchSearchData(signal) {
  const [index, types, collections] = await Promise.all([
    fetchArchiveIndex(signal),
    fetchOptions('tipos', signal),
    fetchOptions('colecciones', signal),
  ])
  return { index, types, collections }
}

/**
 * Ids de todos los archivos de un tipo, en el orden de la portada: primero los destacados y luego
 * el resto, cada grupo al azar. El orden cambia cada ROTATION_MS.
 */
export async function fetchArchiveOrder(typeSlug, signal) {
  const featured = []
  const others = []
  // Strapi entrega 100 por página como máximo.
  for (let page = 1, pageCount = 1; page <= pageCount; page++) {
    const { data, meta } = await requestArchives(
      {
        'filters[tipo][slug][$eq]': typeSlug,
        'fields[0]': 'destacado',
        sort: 'id',
        'pagination[page]': page,
        'pagination[pageSize]': 100,
      },
      signal,
    )
    for (const entry of data) (entry.destacado ? featured : others).push(entry.documentId)
    pageCount = meta.pagination.pageCount
  }
  const now = Date.now() - CHILE_OFFSET_MS
  return [featured, others].flatMap((ids) => shuffleRotating(ids, ROTATION_MS, now))
}

/** Datos de las tarjetas de esos ids, en el mismo orden. */
export async function fetchArchivesByIds(ids, signal) {
  if (!ids.length) return []
  const params = {
    'fields[0]': 'nombre',
    'fields[1]': 'anio_origen',
    'fields[2]': 'mes_origen',
    'fields[3]': 'dia_origen',
    'fields[4]': 'slug',
    'populate[imagenes][fields][0]': 'url',
    'populate[imagenes][fields][1]': 'formats',
    'populate[tipo][fields][0]': 'etiqueta',
    'pagination[pageSize]': ids.length,
  }
  ids.forEach((id, index) => {
    params[`filters[documentId][$in][${index}]`] = id
  })
  const { data } = await requestArchives(params, signal)
  // Strapi no respeta el orden de los ids pedidos.
  return data.map(toArchive).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
}

/** Datos completos de un archivo, con todas sus imágenes. Devuelve null si no existe o no está publicado. */
export async function fetchArchive(slug, signal) {
  const { data } = await requestArchives(
    {
      'filters[slug][$eq]': slug,
      'populate[imagenes][fields][0]': 'url',
      'populate[imagenes][fields][1]': 'formats',
      'populate[imagenes][fields][2]': 'width',
      'populate[imagenes][fields][3]': 'height',
      'populate[imagenes][fields][4]': 'ext',
      'populate[tipo][fields][0]': 'slug',
      'populate[tipo][fields][1]': 'etiqueta',
    },
    signal,
  )
  const entry = data[0]
  if (!entry) return null
  const images = entry.imagenes ?? []
  return {
    title: entry.nombre,
    date: formatDate(entry),
    place: entry.lugar,
    description: entry.descripcion,
    source: entry.procedencia,
    type: entry.tipo && { slug: entry.tipo.slug, label: entry.tipo.etiqueta },
    images: images.map(({ id, url, formats, width, height, ext }, index) => ({
      id,
      width,
      height,
      src: toAbsoluteUrl(formats?.large?.url ?? url),
      fullSrc: toAbsoluteUrl(url),
      thumbSrc: toAbsoluteUrl(formats?.thumbnail?.url ?? url),
      fileName: `${entry.slug}${images.length > 1 ? `-${index + 1}` : ''}${ext}`,
    })),
  }
}
