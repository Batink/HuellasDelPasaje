import { useCallback, useEffect, useState } from 'react'
import { fetchArchive } from '../api/archives.js'

const LOADING = { status: 'loading', archive: null }

/** Datos completos de un archivo. `status`: 'loading' | 'ready' | 'missing' | 'error'. */
export function useArchive(slug) {
  const [state, setState] = useState(LOADING)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchArchive(slug, controller.signal).then(
      (archive) => {
        if (!controller.signal.aborted) setState({ status: archive ? 'ready' : 'missing', archive })
      },
      (error) => {
        if (controller.signal.aborted) return
        console.error(`No se pudo cargar "${slug}":`, error)
        setState({ status: 'error', archive: null })
      },
    )
    return () => controller.abort()
  }, [slug, attempt])

  const retry = useCallback(() => {
    setState(LOADING)
    setAttempt((current) => current + 1)
  }, [])

  return { ...state, retry }
}
