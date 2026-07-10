export function ToastViewport({ toasts, onDismiss }) {
  if (toasts.length === 0) return null

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-[var(--radius-md)] border px-3 py-2 shadow-lg ${
            toast.type === 'error'
              ? 'border-red-200 bg-red-50 text-red-800'
              : toast.type === 'success'
                ? 'border-green-200 bg-green-50 text-green-800'
                : 'border-[var(--border)] bg-white text-[var(--foreground)]'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm">{toast.message}</p>
            <button className="text-xs opacity-70 hover:opacity-100" onClick={() => onDismiss(toast.id)}>
              cerrar
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
