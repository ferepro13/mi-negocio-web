export function LoadingState({ label = 'Cargando...' }) {
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-4 py-3 text-sm text-[var(--muted-foreground)]">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--primary)] border-t-transparent" />
      <span>{label}</span>
    </div>
  )
}
