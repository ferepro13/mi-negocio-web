import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { getMyBusiness } from '../../lib/onboardingApi.js'

export function DashboardPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [business, setBusiness] = useState(null)

  useEffect(() => {
    let mounted = true

    async function load() {
      if (!user) return
      setLoading(true)

      const result = await getMyBusiness(user.id)
      if (!mounted) return

      if (result.error) {
        setError(result.error.message)
      } else {
        setBusiness(result.data)
      }
      setLoading(false)
    }

    load()
    return () => {
      mounted = false
    }
  }, [user])

  useEffect(() => {
    if (loading || error) return
    if (!business) {
      navigate('/onboarding', { replace: true })
      return
    }
  }, [loading, error, business, navigate])

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="font-display text-2xl">Dashboard</h1>
        {loading ? <p className="mt-2 text-sm text-[var(--muted-foreground)]">Cargando negocio...</p> : null}
        {!loading && error ? <p className="mt-2 text-sm text-red-700">{error}</p> : null}
        {!loading && !error && business ? (
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Negocio activo: <strong className="text-[var(--foreground)]">{business.name}</strong> (/{business.slug})
          </p>
        ) : null}
        {!loading && !error && !business ? (
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            Aún no tienes negocio creado. Completa onboarding para habilitar el panel.
          </p>
        ) : null}
        {!loading && !error && business?.is_active === false ? (
          <p className="mt-2 text-sm text-red-700">
            Tu negocio está suspendido. Contacta al soporte para reactivarlo.
          </p>
        ) : null}
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="space-y-2">
          <p className="text-sm text-[var(--muted-foreground)]">Productos</p>
          <p className="text-3xl font-semibold">CRUD</p>
          <Badge tone="success">Habilitado</Badge>
        </Card>
        <Card className="space-y-2">
          <p className="text-sm text-[var(--muted-foreground)]">Categorias</p>
          <p className="text-3xl font-semibold">CRUD</p>
          <Badge tone="success">Habilitado</Badge>
        </Card>
        <Card className="space-y-2">
          <p className="text-sm text-[var(--muted-foreground)]">Estado</p>
          <p className="text-3xl font-semibold">MVP</p>
          <Badge tone="warning">Bootstrap</Badge>
        </Card>
      </div>

      <Card className="flex items-center justify-between">
        <span className="text-sm text-[var(--muted-foreground)]">Siguiente paso recomendado</span>
        {business && business.is_active !== false ? (
          <div className="flex items-center gap-2">
            <Link to="/dashboard/categories">
              <Button variant="secondary">Gestionar categorías</Button>
            </Link>
            <Link to="/dashboard/products">
              <Button variant="secondary">Gestionar productos</Button>
            </Link>
          </div>
        ) : (
          <Link to="/onboarding">
            <Button variant="secondary">Completar onboarding</Button>
          </Link>
        )}
      </Card>
    </div>
  )
}
