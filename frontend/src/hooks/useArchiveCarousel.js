import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchArchiveOrder, fetchArchivesByIds } from '../api/archives.js'

// Tarjetas que se cargan al inicio y cada vez que el carrusel se acerca al final.
const BATCH_SIZE = 8

// pendingIds: archivos que aún no se muestran. moreStatus: 'idle' | 'loading' | 'error'.
const INITIAL = { status: 'loading', items: [], pendingIds: [], moreStatus: 'idle' }

// Lo ya cargado de cada carrusel: al volver a la portada sigue donde estaba. Se renueva al recargar la página.
const savedStates = new Map()

/** Archivos de un tipo para su carrusel, por tandas. `status`: 'loading' | 'ready' | 'error'. */
export function useArchiveCarousel(typeSlug) {
  const [state, setState] = useState(() => savedStates.get(typeSlug) ?? INITIAL)
  const [attempt, setAttempt] = useState(0)
  const controllerRef = useRef(null)
  const loadingMoreRef = useRef(false) // el estado llega tarde para frenar dos pedidos seguidos

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    controllerRef.current = controller
    if (savedStates.has(typeSlug)) return () => controller.abort()

    async function load() {
      try {
        const ids = await fetchArchiveOrder(typeSlug, signal)
        const items = await fetchArchivesByIds(ids.slice(0, BATCH_SIZE), signal)
        if (signal.aborted) return
        setState({ status: 'ready', items, pendingIds: ids.slice(BATCH_SIZE), moreStatus: 'idle' })
      } catch (error) {
        if (signal.aborted) return
        console.error(`No se pudo cargar "${typeSlug}":`, error)
        setState({ ...INITIAL, status: 'error' })
      }
    }

    load()
    return () => controller.abort()
  }, [typeSlug, attempt])

  useEffect(() => {
    if (state.status === 'ready') savedStates.set(typeSlug, { ...state, moreStatus: 'idle' })
  }, [typeSlug, state])

  const retry = useCallback(() => {
    setState(INITIAL)
    setAttempt((current) => current + 1)
  }, [])

  async function loadMore() {
    if (loadingMoreRef.current || !state.pendingIds.length) return
    loadingMoreRef.current = true
    const { signal } = controllerRef.current
    setState((current) => ({ ...current, moreStatus: 'loading' }))
    try {
      const items = await fetchArchivesByIds(state.pendingIds.slice(0, BATCH_SIZE), signal)
      if (signal.aborted) return
      setState((current) => ({
        ...current,
        items: [...current.items, ...items],
        pendingIds: current.pendingIds.slice(BATCH_SIZE),
        moreStatus: 'idle',
      }))
    } catch (error) {
      if (signal.aborted) return
      console.error(`No se pudieron cargar más de "${typeSlug}":`, error)
      setState((current) => ({ ...current, moreStatus: 'error' }))
    } finally {
      loadingMoreRef.current = false
    }
  }

  return {
    status: state.status,
    items: state.items,
    hasMore: state.pendingIds.length > 0,
    moreStatus: state.moreStatus,
    retry,
    loadMore,
  }
}
