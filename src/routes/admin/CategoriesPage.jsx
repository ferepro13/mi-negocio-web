import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { createCategory, listCategories, removeCategory, updateCategoryName } from '../../lib/categoriesApi.js'
import { getMyBusiness, getPrimaryCatalog } from '../../lib/onboardingApi.js'

export function CategoriesPage() {
  const { user } = useAuth()
  const toast = useToast()
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [business, setBusiness] = useState(null)
  const [catalog, setCatalog] = useState(null)
  const [categories, setCategories] = useState([])
  const [newName, setNewName] = useState('')
  const [submitting, setSubmitting] = useState(false)

  async function loadCategories(ownerId) {
    setStatus('loading')
    setError('')

    const businessResult = await getMyBusiness(ownerId)
    if (businessResult.error) {
      setStatus('error')
      setError(businessResult.error.message)
      return
    }

    if (!businessResult.data) {
      setStatus('missing-business')
      return
    }
    if (businessResult.data.is_active === false) {
      setStatus('suspended')
      return
    }

    const catalogResult = await getPrimaryCatalog(businessResult.data.id)
    if (catalogResult.error) {
      setStatus('error')
      setError(catalogResult.error.message)
      return
    }

    if (!catalogResult.data) {
      setStatus('error')
      setError('No se encontró catálogo principal para este negocio.')
      return
    }

    const categoriesResult = await listCategories({
      businessId: businessResult.data.id,
      catalogId: catalogResult.data.id,
    })

    if (categoriesResult.error) {
      setStatus('error')
      setError(categoriesResult.error.message)
      return
    }

    setBusiness(businessResult.data)
    setCatalog(catalogResult.data)
    setCategories(categoriesResult.data)
    setStatus('ready')
  }

  useEffect(() => {
    if (!user) return
    const timerId = window.setTimeout(() => {
      loadCategories(user.id)
    }, 0)
    return () => window.clearTimeout(timerId)
  }, [user])

  async function handleCreateCategory(event) {
    event.preventDefault()
    if (!business || !catalog || !newName.trim()) return
    if (newName.trim().length < 2) {
      toast.error('La categoría debe tener al menos 2 caracteres.')
      return
    }

    setSubmitting(true)
    const result = await createCategory({
      businessId: business.id,
      catalogId: catalog.id,
      name: newName.trim(),
      sortOrder: categories.length,
    })
    setSubmitting(false)

    if (result.error) {
      setError(result.error.message)
      toast.error('No se pudo crear la categoría.')
      return
    }

    setCategories((current) => [...current, result.data])
    setNewName('')
    toast.success('Categoría creada.')
  }

  async function handleRenameCategory(categoryId, name) {
    const trimmed = name.trim()
    if (!trimmed) return
    if (trimmed.length < 2) {
      toast.error('El nombre debe tener al menos 2 caracteres.')
      return
    }

    const result = await updateCategoryName({ categoryId, name: trimmed })
    if (result.error) {
      setError(result.error.message)
      toast.error('No se pudo actualizar la categoría.')
      return
    }

    setCategories((current) => current.map((item) => (item.id === categoryId ? result.data : item)))
    toast.success('Categoría actualizada.')
  }

  async function handleDeleteCategory(categoryId) {
    const confirmed = window.confirm('¿Eliminar esta categoría?')
    if (!confirmed) return

    const result = await removeCategory({ categoryId })
    if (result.error) {
      setError(result.error.message)
      toast.error('No se pudo eliminar la categoría.')
      return
    }

    setCategories((current) => current.filter((item) => item.id !== categoryId))
    toast.success('Categoría eliminada.')
  }

  if (status === 'loading') return <LoadingState label="Cargando categorías..." />
  if (status === 'missing-business') return <Navigate to="/onboarding" replace />
  if (status === 'suspended') {
    return (
      <EmptyState
        title="Cuenta suspendida"
        description="Tu negocio está suspendido. Contacta al soporte para reactivarlo."
      />
    )
  }
  if (status === 'error') {
    return <EmptyState title="No se pudieron cargar las categorías" description={error} />
  }

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="font-display text-2xl">Categorías</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Negocio: <strong className="text-[var(--foreground)]">{business.name}</strong> / Catálogo:{' '}
          <strong className="text-[var(--foreground)]">{catalog.name}</strong>
        </p>
      </Card>

      <Card>
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={handleCreateCategory}>
          <Input
            placeholder="Nueva categoría"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            required
          />
          <Button type="submit" disabled={submitting}>
            {submitting ? 'Creando...' : 'Crear'}
          </Button>
        </form>
      </Card>

      <Card>
        {categories.length === 0 ? (
          <EmptyState
            title="Aún no hay categorías"
            description="Crea la primera categoría para organizar tus productos."
          />
        ) : (
          <div className="space-y-2">
            {categories.map((category) => (
              <CategoryRow
                key={`${category.id}:${category.name}`}
                category={category}
                onRename={handleRenameCategory}
                onDelete={handleDeleteCategory}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function CategoryRow({ category, onRename, onDelete }) {
  const [draft, setDraft] = useState(category.name)
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    if (!draft.trim() || draft.trim() === category.name) return
    setSaving(true)
    await onRename(category.id, draft)
    setSaving(false)
  }

  return (
    <div className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border)] p-3 sm:flex-row sm:items-center">
      <Input value={draft} onChange={(event) => setDraft(event.target.value)} className="sm:flex-1" />
      <div className="flex items-center gap-2">
        <Button variant="outline" onClick={handleSave} disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar'}
        </Button>
        <Button variant="outline" onClick={() => onDelete(category.id)}>
          Eliminar
        </Button>
      </div>
    </div>
  )
}
