import { shuffleRotating } from '../utils/rotation.js'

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

function toArchive(entry) {
  // La primera imagen es la principal. `tarjeta` es la versión WebP liviana que genera el backend.
  const image = entry.imagenes?.[0]
  const url = image?.formats?.tarjeta?.url ?? image?.url
  return {
    id: entry.documentId,
    title: entry.nombre,
    date: formatDate(entry),
    tag: entry.tipo?.etiqueta,
    imageSrc: url && new URL(url, STRAPI_URL).href,
  }
}

async function requestArchives(params, signal) {
  const response = await fetch(`${STRAPI_URL}/api/archivos?${new URLSearchParams(params)}`, { signal })
  if (!response.ok) throw new Error(`Strapi respondió ${response.status}`)
  return response.json()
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
