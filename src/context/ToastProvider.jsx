import { useCallback, useMemo, useState } from 'react'
import { ToastViewport } from '../components/ui/ToastViewport.jsx'
import { ToastContext } from './ToastContextValue.jsx'

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((item) => item.id !== id))
  }, [])

  const showToast = useCallback(
    ({ message, type = 'info', duration = 3000 }) => {
      const id = crypto.randomUUID()
      setToasts((current) => [...current, { id, message, type }])
      window.setTimeout(() => dismissToast(id), duration)
    },
    [dismissToast]
  )

  const value = useMemo(
    () => ({
      showToast,
      success: (message) => showToast({ message, type: 'success' }),
      error: (message) => showToast({ message, type: 'error' }),
      info: (message) => showToast({ message, type: 'info' }),
    }),
    [showToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  )
}
