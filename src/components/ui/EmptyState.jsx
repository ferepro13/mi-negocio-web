export function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-white p-8 text-center">
      <p className="font-display text-2xl">{title}</p>
      {description ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}
