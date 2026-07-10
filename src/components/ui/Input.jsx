export function Input({ className = '', ...props }) {
  return (
    <input
      className={`h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 text-sm outline-none ring-[var(--ring)] placeholder:text-[var(--muted-foreground)] focus:ring-2 ${className}`}
      {...props}
    />
  )
}
