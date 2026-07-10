import { ProductCard } from './ProductCard.jsx'

export function ProductGrid({ products, slug }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} slug={slug} />
      ))}
    </div>
  )
}
