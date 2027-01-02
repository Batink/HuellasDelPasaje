import { useCallback, useEffect, useState } from 'react'
import { fetchArchivesByIds } from '../api/archives.js'

// Tarjetas ya cargadas: al volver desde un archivo la lista aparece de inmediato, en la misma posición.
const knownCards = new Map()

/**
 * Tarjetas de esos ids, en el mismo orden. Recuerda las ya pedidas, así que solo solicita las que faltan.
 * Mientras llegan, `cards` conserva las anteriores. `status`: 'loading' | 'ready' | 'error'.
 */
export function useArchiveCards(ids) {
  const [loaded, setLoaded] = useState(() => new Map(knownCards))
  const [shown, setShown] = useState([])
  const [failedKey, setFailedKey] = useState(null)
  const key = ids.join()
  const isComplete = ids.every((id) => loaded.has(id))

  useEffect(() => {
    if (isComplete || failedKey === key) return
    const wanted = key.split(',')
    const controller = new AbortController()
    fetchArchivesByIds(wanted.filter((id) => !loaded.has(id)), controller.signal).then(
      (cards) => {
        for (const card of cards) knownCards.set(card.id, card)
        if (controller.signal.aborted) return
        setLoaded((current) => {
          const next = new Map(current)
          // Los que no vengan (por ejemplo, recién despublicados) quedan como vacíos para no volver a pedirlos.
          for (const id of wanted) if (!next.has(id)) next.set(id, null)
          for (const card of cards) next.set(card.id, card)
          return next
        })
      },
      (error) => {
        if (controller.signal.aborted) return
        console.error('No se pudieron cargar las tarjetas:', error)
        setFailedKey(key)
      },
    )
    return () => controller.abort()
  }, [key, isComplete, failedKey, loaded])

  if (isComplete && shown.join() !== key) setShown(ids)

  const retry = useCallback(() => setFailedKey(null), [])
  const status = isComplete ? 'ready' : failedKey === key ? 'error' : 'loading'
  return { status, cards: shown.map((id) => loaded.get(id)).filter(Boolean), retry }
}
