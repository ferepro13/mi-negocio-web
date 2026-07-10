import { useState, useCallback } from 'react'
import { isRetryableError } from '../lib/errorMessages.js'

/**
 * Hook para manejar estados de error con opción de reintentar.
 * @param {Function} asyncFn - Función asíncrona a ejecutar
 * @param {Object} options - Opciones adicionales
 * @param {number} options.initialDelay - Delay inicial en ms (default: 1000)
 * @param {number} options.maxRetries - Máximo de reintentos (default: 3)
 * @returns {Object} Estado y funciones del hook
 */
export function useRetry(asyncFn, options = {}) {
  const { initialDelay = 1000, maxRetries = 3 } = options

  const [status, setStatus] = useState('idle') // idle | loading | success | error
  const [error, setError] = useState(null)
  const [retryCount, setRetryCount] = useState(0)
  const [retrying, setRetrying] = useState(false)

  const execute = useCallback(
    async (...args) => {
      setStatus('loading')
      setError(null)

      try {
        const result = await asyncFn(...args)
        if (result.error) {
          setStatus('error')
          setError(result.error)
          return result
        }
        setStatus('success')
        setRetryCount(0)
        return result
      } catch (err) {
        setStatus('error')
        setError(err)
        return { data: null, error: err }
      }
    },
    [asyncFn]
  )

  const retry = useCallback(async () => {
    if (!isRetryableError(error)) {
      return { data: null, error }
    }

    if (retryCount >= maxRetries) {
      return { data: null, error }
    }

    setRetrying(true)
    const delay = initialDelay * Math.pow(2, retryCount) // Exponential backoff

    await new Promise((resolve) => setTimeout(resolve, delay))

    setRetryCount((prev) => prev + 1)
    setRetrying(false)

    return execute()
  }, [error, retryCount, maxRetries, initialDelay, execute])

  const reset = useCallback(() => {
    setStatus('idle')
    setError(null)
    setRetryCount(0)
    setRetrying(false)
  }, [])

  const canRetry = error && isRetryableError(error) && retryCount < maxRetries

  return {
    status,
    error,
    retryCount,
    retrying,
    canRetry,
    execute,
    retry,
    reset,
  }
}

/**
 * Componente de estado de error con botón de reintento.
 * @param {Object} props
 * @param {Error|null} props.error - Error a mostrar
 * @param {Function} props.onRetry - Función de reintentar
 * @param {boolean} props.canRetry - Si puede reintentar
 * @param {boolean} props.retrying - Si está reintentando actualmente
 * @param {string} props.message - Mensaje personalizado (opcional)
 */
export function ErrorStateWithRetry({ error, onRetry, canRetry, retrying, message }) {
  const errorMessage = typeof error === 'string' ? error : error?.message || 'Ocurrió un error'

  return (
    <div className="flex flex-col items-center gap-3 rounded-[var(--radius-lg)] border border-red-200 bg-red-50 p-4 text-center">
      <p className="text-sm text-red-700">{message || errorMessage}</p>
      {canRetry && (
        <button
          onClick={onRetry}
          disabled={retrying}
          className="rounded-[var(--radius-md)] bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          {retrying ? 'Reintentando...' : 'Reintentar'}
        </button>
      )}
    </div>
  )
}
