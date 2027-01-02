import { useCallback, useEffect, useState } from 'react'
import { fetchSearchData } from '../api/archives.js'

const LOADING = { status: 'loading', index: [], types: [], collections: [] }

/** Índice de archivos y opciones de los filtros. `status`: 'loading' | 'ready' | 'error'. */
export function useSearchData() {
  const [state, setState] = useState(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchSearchData(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', ...data })
      },
      (error) => {
        if (controller.signal.aborted) return
        console.error('No se pudo cargar la búsqueda:', error)
        setState({ ...LOADING, status: 'error' })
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
