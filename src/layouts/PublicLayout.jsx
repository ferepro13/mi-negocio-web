import { Outlet, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { CartDrawer } from '../components/public/CartDrawer.jsx'
import { fetchPublicCatalogBySlug } from '../lib/publicCatalogApi.js'
import { useCart } from '../hooks/useCart.js'

export function PublicLayout() {
  const location = useLocation()
  const [business, setBusiness] = useState(null)
  const { setScope } = useCart()

  // Extraer slug de la URL actual
  useEffect(() => {
    const pathParts = location.pathname.split('/').filter(Boolean)
    if (pathParts.length >= 1) {
      const slug = pathParts[0]
      setScope(`catalog:${slug}`)
      fetchPublicCatalogBySlug(slug).then((result) => {
        if (result.data?.business) {
          setBusiness(result.data.business)
        }
      })
    }
  }, [location.pathname, setScope])

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <Outlet />
      {/* Carrito visible en todas las rutas públicas */}
      <CartDrawer business={business} />
    </main>
  )
}
