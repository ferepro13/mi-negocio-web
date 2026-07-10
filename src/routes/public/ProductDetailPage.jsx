import { Link, useParams } from 'react-router-dom'
import { ProductDetailCard } from '../../components/public/ProductDetailCard.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { usePublicProduct } from '../../hooks/usePublicProduct.js'

export function ProductDetailPage() {
  const { slug, id } = useParams()
  const { status, error, data } = usePublicProduct({ slug, productId: id })

  if (status === 'loading') {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <LoadingState label="Cargando producto..." />
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <EmptyState
          title="No pudimos cargar el producto"
          description={error?.message ?? 'Intenta nuevamente en unos instantes.'}
        />
      </div>
    )
  }

  if (status === 'not-found') {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10">
        <EmptyState
          title="Producto no encontrado"
          description="El producto no existe o no pertenece a este negocio."
          action={
            <Link to={`/${slug}`}>
              <Button variant="outline">Volver al catalogo</Button>
            </Link>
          }
        />
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:py-10">
      <Link to={`/${slug}`} className="text-sm font-semibold text-[var(--primary)]">
        ← Volver al catalogo
      </Link>
      <ProductDetailCard business={data.business} category={data.category} product={data.product} />
    </div>
  )
}
