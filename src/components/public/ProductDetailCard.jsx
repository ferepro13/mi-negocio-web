// se importa de 'storage.js' getProductImageUrl para mostrar la imagen del producto
import { Badge } from '../ui/Badge.jsx'
import { Card } from '../ui/Card.jsx'
import { getProductImageUrl } from '../../lib/storage.js'
import { useCart } from '../../hooks/useCart.js'

// eslint-disable-next-line no-unused-vars
export function ProductDetailCard({ business, category, product }) {
  // Integración con el sistema de carrito
  const { addItem, increment, decrement, getItemQuantity } = useCart()
  const quantity = getItemQuantity(product.id)
  const inCart = quantity > 0

  // se usa getProductImageUrl para construir la URL pública de la imagen del producto
  const imageUrl = getProductImageUrl(product.image_path)

  function handleAddToCart() {
    if (!product.in_stock) return
    addItem({ productId: product.id, name: product.name, price: product.price })
  }

  function handleIncrement() {
    increment(product.id)
  }

  function handleDecrement() {
    decrement(product.id)
  }

  return (
    <Card className="space-y-4">
      {/* se muestra la imagen del producto como imagen principal */}
      {imageUrl && (
        <div className="w-full overflow-hidden rounded-[var(--radius-lg)] bg-gray-100">
          <img
            src={imageUrl}
            alt={product.name}
            className="max-h-96 w-full object-contain"
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {category?.name ? <Badge>{category.name}</Badge> : null}
        {product.is_featured ? <Badge tone="warning">Destacado</Badge> : null}
        {!product.in_stock ? <Badge>Sin stock</Badge> : null}
      </div>

      <h1 className="font-display text-3xl">{product.name}</h1>

      {product.description ? <p className="text-[var(--muted-foreground)]">{product.description}</p> : null}

      <div className="flex items-center gap-2">
        {product.price != null ? <p className="text-2xl font-bold">${Number(product.price).toFixed(2)}</p> : null}
        {product.compare_at_price != null ? (
          <p className="text-sm text-[var(--muted-foreground)] line-through">
            ${Number(product.compare_at_price).toFixed(2)}
          </p>
        ) : null}
      </div>

      {/* Controles del carrito para detail */}
      {product.in_stock ? (
        <div className="space-y-3">
          {inCart ? (
            <div className="flex items-center justify-center gap-4 rounded-[var(--radius-md)] border border-[var(--primary)] bg-[var(--primary)]/5 p-3">
              <button
                onClick={handleDecrement}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-xl hover:bg-gray-100"
                aria-label="Disminuir cantidad"
              >
                −
              </button>
              <span className="w-12 text-center text-xl font-semibold">{quantity}</span>
              <button
                onClick={handleIncrement}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--border)] text-xl hover:bg-gray-100"
                aria-label="Aumentar cantidad"
              >
                +
              </button>
              {quantity > 0 && (
                <span className="ml-2 font-semibold text-[var(--primary)]">
                  ${((product.price ?? 0) * quantity).toFixed(2)}
                </span>
              )}
            </div>
          ) : (
            <button
              onClick={handleAddToCart}
              className="w-full rounded-[var(--radius-md)] bg-[var(--primary)] py-3 text-base font-semibold text-white transition hover:opacity-90"
            >
              Agregar al pedido
            </button>
          )}
        </div>
      ) : (
        <p className="text-sm text-[var(--muted-foreground)]">Producto sin stock por el momento.</p>
      )}
    </Card>
  )
}
