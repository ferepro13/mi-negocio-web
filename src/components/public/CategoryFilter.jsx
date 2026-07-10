export function CategoryFilter({ categories, selectedCategory, onCategoryChange }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2">
      <button
        className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
          selectedCategory === 'all'
            ? 'bg-[var(--primary)] text-white'
            : 'border border-[var(--border)] bg-white text-[var(--foreground)]'
        }`}
        onClick={() => onCategoryChange('all')}
      >
        Todas
      </button>

      {categories.map((category) => (
        <button
          key={category.id}
          className={`whitespace-nowrap rounded-full px-4 py-2 text-sm ${
            selectedCategory === category.id
              ? 'bg-[var(--primary)] text-white'
              : 'border border-[var(--border)] bg-white text-[var(--foreground)]'
          }`}
          onClick={() => onCategoryChange(category.id)}
        >
          {category.name}
        </button>
      ))}
    </div>
  )
}
