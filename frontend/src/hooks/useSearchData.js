import { useCallback, useEffect, useState } from 'react'
import { fetchSearchData } from '../api/archives.js'

const LOADING = { status: 'loading', index: [], types: [], collections: [] }

// Lo último cargado: al volver a entrar se muestra de inmediato mientras se actualiza por detrás.
let lastData = null

/** Índice de archivos y opciones de los filtros. `status`: 'loading' | 'ready' | 'error'. */
export function useSearchData() {
  const [state, setState] = useState(() => (lastData ? { status: 'ready', ...lastData } : LOADING))
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchSearchData(controller.signal).then(
      (data) => {
        if (controller.signal.aborted) return
        lastData = data
        setState({ status: 'ready', ...data })
      },
      (error) => {
        if (controller.signal.aborted) return
        console.error('No se pudo cargar la búsqueda:', error)
        if (!lastData) setState({ ...LOADING, status: 'error' })
      },
    )
    return () => controller.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState(LOADING)
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, retry }
}
