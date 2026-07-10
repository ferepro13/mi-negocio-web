import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { listCategories } from '../../lib/categoriesApi.js'
import { getMyBusiness, getPrimaryCatalog } from '../../lib/onboardingApi.js'
import { createProduct, deleteProduct, listProducts, updateProduct, uploadProductImage } from '../../lib/productsApi.js'
import { optimizeProductImage } from '../../lib/imageOptimization.js'

export function ProductsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [workspace, setWorkspace] = useState(null)
  const [categories, setCategories] = useState([])
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [activeFilter, setActiveFilter] = useState('all')
  const [editing, setEditing] = useState(null)

  function setFailure(message) {
    setStatus('error')
    setError(message)
  }

  const loadWorkspace = useCallback(async (ownerId) => {
    setStatus('loading')
    setError('')
    const businessResult = await getMyBusiness(ownerId)
    if (businessResult.error) return setFailure(businessResult.error.message)
    if (!businessResult.data) return setStatus('missing-business')
    if (businessResult.data.is_active === false) return setStatus('suspended')

    const catalogResult = await getPrimaryCatalog(businessResult.data.id)
    if (catalogResult.error) return setFailure(catalogResult.error.message)
    if (!catalogResult.data) return setFailure('No se encontró catálogo principal para este negocio.')

    const [categoriesResult, productsResult] = await Promise.all([
      listCategories({ businessId: businessResult.data.id, catalogId: catalogResult.data.id }),
      listProducts({ businessId: businessResult.data.id, catalogId: catalogResult.data.id }),
    ])
    if (categoriesResult.error) return setFailure(categoriesResult.error.message)
    if (productsResult.error) return setFailure(productsResult.error.message)

    setWorkspace({ business: businessResult.data, catalog: catalogResult.data })
    setCategories(categoriesResult.data)
    setProducts(productsResult.data)
    setStatus('ready')
  }, [])

  useEffect(() => {
    if (!user) return
    const timerId = window.setTimeout(() => {
      loadWorkspace(user.id)
    }, 0)
    return () => window.clearTimeout(timerId)
  }, [user, loadWorkspace])

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const text = search.trim().toLowerCase()
      const byText =
        !text || product.name?.toLowerCase().includes(text) || product.description?.toLowerCase().includes(text)
      const byCategory = categoryFilter === 'all' || product.category_id === categoryFilter
      const byActive =
        activeFilter === 'all' ||
        (activeFilter === 'active' && product.is_active) ||
        (activeFilter === 'inactive' && !product.is_active)
      return byText && byCategory && byActive
    })
  }, [products, search, categoryFilter, activeFilter])

  async function handleQuickToggle(product, field) {
    const result = await updateProduct({
      productId: product.id,
      patch: { [field]: !product[field] },
    })
    if (result.error) {
      setError(result.error.message)
      toast.error('No se pudo actualizar el producto.')
      return
    }
    setProducts((current) => current.map((item) => (item.id === product.id ? result.data : item)))
    toast.success('Producto actualizado.')
  }

  async function handleDelete(productId) {
    if (!window.confirm('¿Eliminar este producto?')) return
    const result = await deleteProduct({ productId })
    if (result.error) {
      setError(result.error.message)
      toast.error('No se pudo eliminar el producto.')
      return
    }
    setProducts((current) => current.filter((item) => item.id !== productId))
    toast.success('Producto eliminado.')
  }

  async function handleSaveForm(values, imageFile) {
    if (!workspace) return
    setError('')

    const payload = {
      business_id: workspace.business.id,
      catalog_id: workspace.catalog.id,
      category_id: values.category_id || null,
      name: values.name.trim(),
      description: values.description.trim() || null,
      price: values.price ? Number(values.price) : null,
      compare_at_price: values.compare_at_price ? Number(values.compare_at_price) : null,
      is_active: values.is_active,
      in_stock: values.in_stock,
      is_featured: values.is_featured,
      sort_order: values.sort_order,
    }

    if (payload.compare_at_price != null && payload.price != null && payload.compare_at_price <= payload.price) {
      setError('El precio anterior debe ser mayor al precio actual para marcar oferta.')
      toast.error('Revisa los precios de oferta.')
      return
    }

    if (editing?.mode === 'create') {
      const createResult = await createProduct(payload)
      if (createResult.error) {
        setError(createResult.error.message)
        toast.error('No se pudo crear el producto.')
        return
      }

      let finalProduct = createResult.data
      if (imageFile) {
        const uploadResult = await uploadProductImage({
          businessId: workspace.business.id,
          productId: createResult.data.id,
          file: imageFile,
        })
        if (uploadResult.error) {
          setError(uploadResult.error.message)
          toast.error('Producto creado, pero falló la subida de imagen.')
        } else {
          const patchResult = await updateProduct({
            productId: createResult.data.id,
            patch: { image_path: uploadResult.path },
          })
          if (!patchResult.error && patchResult.data) finalProduct = patchResult.data
        }
      }

      setProducts((current) => [finalProduct, ...current])
      setEditing(null)
      toast.success('Producto creado.')
      return
    }

    const updateResult = await updateProduct({
      productId: editing.product.id,
      patch: payload,
    })
    if (updateResult.error) {
      setError(updateResult.error.message)
      toast.error('No se pudo guardar el producto.')
      return
    }

    let finalProduct = updateResult.data
    if (imageFile) {
      const uploadResult = await uploadProductImage({
        businessId: workspace.business.id,
        productId: editing.product.id,
        file: imageFile,
      })
      if (uploadResult.error) {
        setError(uploadResult.error.message)
        toast.error('Producto guardado, pero falló la subida de imagen.')
      } else {
        const patchResult = await updateProduct({
          productId: editing.product.id,
          patch: { image_path: uploadResult.path },
        })
        if (!patchResult.error && patchResult.data) finalProduct = patchResult.data
      }
    }

    setProducts((current) => current.map((item) => (item.id === editing.product.id ? finalProduct : item)))
    setEditing(null)
    toast.success('Producto actualizado.')
  }

  if (status === 'loading') return <LoadingState label="Cargando productos..." />
  if (status === 'missing-business') return <Navigate to="/onboarding" replace />
  if (status === 'suspended') {
    return (
      <EmptyState
        title="Cuenta suspendida"
        description="Tu negocio está suspendido. Contacta al soporte para reactivarlo."
      />
    )
  }
  if (status === 'error') return <EmptyState title="No se pudieron cargar los productos" description={error} />

  return (
    <div className="space-y-4">
      <Card className="space-y-2">
        <h1 className="font-display text-2xl">Productos</h1>
        <p className="text-sm text-[var(--muted-foreground)]">
          Negocio: <strong className="text-[var(--foreground)]">{workspace.business.name}</strong> / Catálogo:{' '}
          <strong className="text-[var(--foreground)]">{workspace.catalog.name}</strong>
        </p>
        {error ? <p className="text-sm text-red-700">{error}</p> : null}
      </Card>

      <Card className="space-y-3">
        <div className="grid gap-2 md:grid-cols-3">
          <Input placeholder="Buscar productos..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-10 rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 text-sm"
          >
            <option value="all">Todas las categorías</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <select
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
            className="h-10 rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 text-sm"
          >
            <option value="all">Todos los estados</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>
        <Button
          onClick={() =>
            setEditing({
              mode: 'create',
            })
          }
        >
          Nuevo producto
        </Button>
      </Card>

      <Card>
        {filteredProducts.length === 0 ? (
          <EmptyState title="Sin productos" description="Crea o ajusta filtros para ver resultados." />
        ) : (
          <div className="space-y-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col gap-2 rounded-[var(--radius-md)] border border-[var(--border)] p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-[var(--muted-foreground)]">
                      ${product.price ? Number(product.price).toFixed(2) : '0.00'}
                      {product.compare_at_price ? ` / antes $${Number(product.compare_at_price).toFixed(2)}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {product.is_active ? <Badge tone="success">Activo</Badge> : <Badge>Inactivo</Badge>}
                    {!product.in_stock ? <Badge tone="warning">Sin stock</Badge> : null}
                    {product.is_featured ? <Badge tone="warning">Destacado</Badge> : null}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => handleQuickToggle(product, 'is_active')}>
                    {product.is_active ? 'Desactivar' : 'Activar'}
                  </Button>
                  <Button variant="outline" onClick={() => handleQuickToggle(product, 'in_stock')}>
                    {product.in_stock ? 'Marcar sin stock' : 'Marcar con stock'}
                  </Button>
                  <Button variant="outline" onClick={() => handleQuickToggle(product, 'is_featured')}>
                    {product.is_featured ? 'Quitar destacado' : 'Destacar'}
                  </Button>
                  <Button variant="outline" onClick={() => setEditing({ mode: 'edit', product })}>
                    Editar
                  </Button>
                  <Button variant="outline" onClick={() => handleDelete(product.id)}>
                    Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {editing ? (
        <ProductFormCard
          mode={editing.mode}
          product={editing.product}
          categories={categories}
          onCancel={() => setEditing(null)}
          onSave={handleSaveForm}
          defaultSortOrder={products.length}
        />
      ) : null}
    </div>
  )
}

function ProductFormCard({ mode, product, categories, onCancel, onSave, defaultSortOrder }) {
  const toast = useToast()
  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price ?? '',
    compare_at_price: product?.compare_at_price ?? '',
    category_id: product?.category_id || '',
    is_active: product?.is_active ?? true,
    in_stock: product?.in_stock ?? true,
    is_featured: product?.is_featured ?? false,
    sort_order: product?.sort_order ?? defaultSortOrder,
  })
  const [file, setFile] = useState(null)
  const [saving, setSaving] = useState(false)

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.name.trim()) {
      toast.error('El nombre del producto es obligatorio.')
      return
    }
    if (form.price && Number(form.price) < 0) {
      toast.error('El precio no puede ser negativo.')
      return
    }
    let fileToUpload = file
    if (fileToUpload) {
      try {
        const optimized = await optimizeProductImage(fileToUpload, {
          maxDimension: 800,
          targetBytes: 75_000,
        })
        fileToUpload = optimized.file
        if (optimized.bytes > 300 * 1024) {
          toast.error('No pudimos optimizar la imagen por debajo de 300KB. Usa una foto más liviana.')
          return
        }
      } catch (error) {
        toast.error(error?.message ?? 'No pudimos optimizar la imagen.')
        return
      }
    }
    setSaving(true)
    await onSave(form, fileToUpload)
    setSaving(false)
  }

  return (
    <Card>
      <h2 className="font-display text-xl">{mode === 'create' ? 'Nuevo producto' : 'Editar producto'}</h2>
      <form className="mt-3 space-y-3" onSubmit={handleSubmit}>
        <Input placeholder="Nombre" value={form.name} onChange={(e) => setField('name', e.target.value)} required />
        <textarea
          placeholder="Descripción"
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          className="min-h-24 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-3 text-sm"
        />
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            placeholder="Precio"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={(e) => setField('price', e.target.value)}
          />
          <Input
            placeholder="Precio anterior (oferta)"
            type="number"
            step="0.01"
            min="0"
            value={form.compare_at_price}
            onChange={(e) => setField('compare_at_price', e.target.value)}
          />
        </div>

        <select
          value={form.category_id}
          onChange={(e) => setField('category_id', e.target.value)}
          className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 text-sm"
        >
          <option value="">Sin categoría</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <label className="block text-sm">
          Imagen principal
          <input
            type="file"
            accept="image/*"
            className="mt-1 block w-full text-sm"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <span className="mt-1 block text-xs text-[var(--muted-foreground)]">
            Se optimiza automáticamente a .webp (800px) antes de subir.
          </span>
        </label>

        <div className="grid gap-2 sm:grid-cols-3">
          <ToggleField
            label="Activo"
            checked={form.is_active}
            onChange={() => setField('is_active', !form.is_active)}
          />
          <ToggleField
            label="Stock disponible"
            checked={form.in_stock}
            onChange={() => setField('in_stock', !form.in_stock)}
          />
          <ToggleField
            label="Destacado"
            checked={form.is_featured}
            onChange={() => setField('is_featured', !form.is_featured)}
          />
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Guardando...' : mode === 'create' ? 'Crear producto' : 'Guardar cambios'}
          </Button>
          <Button variant="outline" type="button" onClick={onCancel}>
            Cancelar
          </Button>
        </div>
      </form>
    </Card>
  )
}

function ToggleField({ label, checked, onChange }) {
  return (
    <label className="flex items-center gap-2 rounded-[var(--radius-md)] border border-[var(--border)] px-3 py-2 text-sm">
      <input type="checkbox" checked={checked} onChange={onChange} />
      {label}
    </label>
  )
}
