// se importa de 'storage.js' getProductImageUrl y de 'context/CartContext.jsx' useCart
import { Link } from 'react-router-dom'
import { Badge } from '../ui/Badge.jsx'
import { getProductImageUrl } from '../../lib/storage.js'
import { useCart } from '../../hooks/useCart.js'

export function ProductCard({ product, slug }) {
  // se usa getProductImageUrl para construir la URL pública de la imagen
  const imageUrl = getProductImageUrl(product.image_path)
  // se usa useCart para obtener la cantidad actual en el carrito
  const { addItem, increment, decrement, getItemQuantity } = useCart()
  const quantity = getItemQuantity(product.id)
  const inCart = quantity > 0

  function handleAddToCart(event) {
    event.preventDefault()
    event.stopPropagation()
    if (!product.in_stock) return
    addItem({ productId: product.id, name: product.name, price: product.price })
  }

  function handleIncrement(event) {
    event.preventDefault()
    event.stopPropagation()
    increment(product.id)
  }

  function handleDecrement(event) {
    event.preventDefault()
    event.stopPropagation()
    decrement(product.id)
  }

  return (
    <Link
      to={`/${slug}/p/${product.id}`}
      className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white shadow-sm transition hover:shadow-md"
    >
      {/* se muestra imagen del producto si existe */}
      {imageUrl ? (
        <div className="aspect-square w-full overflow-hidden rounded-t-[var(--radius-lg)] bg-gray-100">
          <img src={imageUrl} alt={product.name} className="h-full w-full object-cover" />
        </div>
      ) : (
        <div className="aspect-square w-full overflow-hidden rounded-t-[var(--radius-lg)] bg-gray-100">
          <div className="flex h-full w-full items-center justify-center text-4xl text-gray-300">📦</div>
        </div>
      )}
      <div className="space-y-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 font-semibold">{product.name}</p>
          {product.is_featured ? <Badge tone="warning">Destacado</Badge> : null}
        </div>
        {product.description ? (
          <p className="line-clamp-2 text-sm text-[var(--muted-foreground)]">{product.description}</p>
        ) : null}
        <div className="flex items-end justify-between">
          <div className="flex items-center gap-2">
            {product.price != null ? <p className="text-lg font-bold">${Number(product.price).toFixed(2)}</p> : null}
            {product.compare_at_price != null ? (
              <p className="text-sm text-[var(--muted-foreground)] line-through">
                ${Number(product.compare_at_price).toFixed(2)}
              </p>
            ) : null}
          </div>
          {!product.in_stock ? <Badge>Sin stock</Badge> : null}
        </div>

        {/* Controles del carrito */}
        {product.in_stock ? (
          <div className="pt-2">
            {inCart ? (
              <div className="flex items-center justify-center gap-3 rounded-[var(--radius-md)] border border-[var(--primary)] bg-[var(--primary)]/5 p-2">
                <button
                  onClick={handleDecrement}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-lg hover:bg-gray-100"
                  aria-label="Disminuir cantidad"
                >
                  −
                </button>
                <span className="w-8 text-center font-semibold">{quantity}</span>
                <button
                  onClick={handleIncrement}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] text-lg hover:bg-gray-100"
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
              </div>
            ) : (
              <button
                onClick={handleAddToCart}
                className="w-full rounded-[var(--radius-md)] bg-[var(--primary)] py-2 text-sm font-semibold text-white transition hover:opacity-90"
              >
                Agregar al pedido
              </button>
            )}
          </div>
        ) : (
          <p className="pt-2 text-center text-sm text-[var(--muted-foreground)]">Sin stock disponible</p>
        )}
      </div>
    </Link>
  )
}
