import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { CatalogHeader } from '../../components/public/CatalogHeader.jsx'
import { CategoryFilter } from '../../components/public/CategoryFilter.jsx'
import { ProductGrid } from '../../components/public/ProductGrid.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { usePublicCatalog } from '../../hooks/usePublicCatalog.js'

export function CatalogPage() {
  const { slug } = useParams()
  const { status, error, business, categories, products } = usePublicCatalog(slug)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch = selectedCategory === 'all' || product.category_id === selectedCategory
      const searchValue = search.trim().toLowerCase()
      const searchMatch =
        !searchValue ||
        product.name?.toLowerCase().includes(searchValue) ||
        product.description?.toLowerCase().includes(searchValue)
      return categoryMatch && searchMatch
    })
  }, [products, selectedCategory, search])

  if (status === 'loading') {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <LoadingState label="Cargando catalogo..." />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <EmptyState
          title="No pudimos cargar el catalogo"
          description={error?.message ?? 'Intenta nuevamente en unos instantes.'}
        />
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-10">
        <EmptyState
          title="Negocio no encontrado"
          description="Verifica el enlace compartido por el negocio."
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-6 sm:py-10">
      <CatalogHeader business={business} />

      <section className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-4">
        <div className="mb-3">
          <Input
            placeholder="Buscar productos..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <CategoryFilter
          categories={categories}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
        />
      </section>

      {filteredProducts.length === 0 ? (
        <EmptyState
          title="No hay productos para mostrar"
          description="Prueba cambiando los filtros o el termino de busqueda."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSearch('')
                setSelectedCategory('all')
              }}
            >
              Limpiar filtros
            </Button>
          }
        />
      ) : (
        <ProductGrid products={filteredProducts} slug={slug} />
      )}
    </div>
  )
}
