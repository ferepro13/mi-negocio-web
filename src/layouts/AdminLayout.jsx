import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { supabase } from '../lib/supabase.js'

export function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()

  async function handleLogout() {
    if (!supabase) return
    await supabase.auth.signOut()
    navigate('/login', { replace: true })
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-6 md:px-6">
        <header className="mb-6 flex items-center justify-between rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-4 py-3">
          <div>
            <p className="font-display text-xl">CatálogoYa Admin</p>
            <p className="text-xs text-[var(--muted-foreground)]">{user?.email || 'sin email'}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm ${
                location.pathname === '/dashboard' ? 'bg-[var(--primary)] text-white' : 'border border-[var(--border)]'
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/dashboard/categories"
              className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm ${
                location.pathname.startsWith('/dashboard/categories')
                  ? 'bg-[var(--primary)] text-white'
                  : 'border border-[var(--border)]'
              }`}
            >
              Categorías
            </Link>
            <Link
              to="/dashboard/products"
              className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm ${
                location.pathname.startsWith('/dashboard/products')
                  ? 'bg-[var(--primary)] text-white'
                  : 'border border-[var(--border)]'
              }`}
            >
              Productos
            </Link>
            {/* se agrega enlace a configuración del negocio */}
            <Link
              to="/dashboard/settings"
              className={`rounded-[var(--radius-sm)] px-3 py-1.5 text-sm ${
                location.pathname.startsWith('/dashboard/settings')
                  ? 'bg-[var(--primary)] text-white'
                  : 'border border-[var(--border)]'
              }`}
            >
              Configuración
            </Link>
            <button
              onClick={handleLogout}
              className="rounded-[var(--radius-sm)] border border-[var(--border)] px-3 py-1.5 text-sm hover:bg-gray-50"
            >
              Cerrar sesión
            </button>
          </div>
        </header>
        <Outlet />
      </div>
    </main>
  )
}
