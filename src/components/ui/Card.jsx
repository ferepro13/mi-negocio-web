export function Card({ children, className = '' }) {
  return (
    <section
      className={`rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--card)] p-5 shadow-sm ${className}`}
    >
      {children}
    </section>
  )
}
