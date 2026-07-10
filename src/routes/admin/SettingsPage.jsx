import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { EmptyState } from '../../components/ui/EmptyState.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { LoadingState } from '../../components/ui/LoadingState.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { getMyBusiness } from '../../lib/onboardingApi.js'
import { getBusinessDetails, updateBusiness, uploadBusinessLogo, uploadBusinessCover } from '../../lib/settingsApi.js'
import { getBusinessLogoUrl, getBusinessCoverUrl } from '../../lib/storage.js'
import { isValidSlug, slugify } from '../../lib/slug.js'

export function SettingsPage() {
  const { user } = useAuth()
  const toast = useToast()
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [business, setBusiness] = useState(null)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [isActive, setIsActive] = useState(true)
  const [logoFile, setLogoFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true

    async function load() {
      if (!user) return
      setStatus('loading')
      setError('')

      const businessResult = await getMyBusiness(user.id)
      if (!mounted) return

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

      const detailsResult = await getBusinessDetails(businessResult.data.id)
      if (!mounted) return

      if (detailsResult.error) {
        setStatus('error')
        setError(detailsResult.error.message)
        return
      }

      const b = detailsResult.data
      setBusiness(b)
      setName(b.name || '')
      setSlug(b.slug || '')
      setDescription(b.description || '')
      setWhatsapp(b.whatsapp || '')
      setIsActive(b.is_active ?? true)
      setStatus('ready')
    }

    load()
    return () => {
      mounted = false
    }
  }, [user])

  const slugError = (() => {
    if (!slug) return 'El slug es requerido.'
    if (!isValidSlug(slug)) return 'Usa 4-50 caracteres: minúsculas, números y guiones.'
    return ''
  })()

  async function handleSubmit(event) {
    event.preventDefault()
    if (!business) return
    setError('')

    if (!name.trim() || !whatsapp.trim() || slugError) {
      setError('Completa los campos requeridos con un formato válido.')
      toast.error('Revisa los datos del formulario.')
      return
    }

    if (!/^\+?\d{8,15}$/.test(whatsapp.trim())) {
      setError('WhatsApp debe incluir código de país y solo números.')
      toast.error('Formato de WhatsApp inválido.')
      return
    }

    setSaving(true)

    const patch = {
      name: name.trim(),
      slug: slug.trim(),
      description: description.trim() || null,
      whatsapp: whatsapp.trim(),
      is_active: isActive,
    }

    let finalPatch = patch

    if (logoFile) {
      const logoUpload = await uploadBusinessLogo({ businessId: business.id, file: logoFile })
      if (logoUpload.error) {
        toast.error('Negocio actualizado, pero falló la subida del logo.')
      } else {
        finalPatch = { ...finalPatch, logo_path: logoUpload.path }
      }
    }

    if (coverFile) {
      const coverUpload = await uploadBusinessCover({ businessId: business.id, file: coverFile })
      if (coverUpload.error) {
        toast.error('Negocio actualizado, pero falló la subida de la portada.')
      } else {
        finalPatch = { ...finalPatch, cover_path: coverUpload.path }
      }
    }

    const result = await updateBusiness({ businessId: business.id, patch: finalPatch })
    setSaving(false)

    if (result.error) {
      if (result.error.code === '23505') {
        setError('Este slug ya está en uso. Elige otro.')
        toast.error('Slug ya en uso.')
      } else {
        setError(result.error.message)
        toast.error('No se pudo guardar los cambios.')
      }
      return
    }

    setBusiness(result.data)
    setLogoFile(null)
    setCoverFile(null)
    toast.success('Cambios guardados correctamente.')
  }

  if (status === 'loading') return <LoadingState label="Cargando configuración..." />
  if (status === 'missing-business') return <Navigate to="/onboarding" replace />
  if (status === 'suspended') {
    return (
      <EmptyState
        title="Cuenta suspendida"
        description="Tu negocio está suspendido. Contacta al soporte para reactivarlo."
      />
    )
  }
  if (status === 'error') return <EmptyState title="No se pudo cargar la configuración" description={error} />

  const catalogUrl = `/${business?.slug || ''}`
  const logoPreview = logoFile ? URL.createObjectURL(logoFile) : getBusinessLogoUrl(business?.logo_path)
  const coverPreview = coverFile ? URL.createObjectURL(coverFile) : getBusinessCoverUrl(business?.cover_path)

  return (
    <div className="space-y-4">
      <Card>
        <h1 className="font-display text-2xl">Configuración del negocio</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Edita los datos de tu negocio. Los cambios se reflejarán en tu catálogo público.
        </p>
        <Link to={catalogUrl} target="_blank" className="mt-2 inline-block text-sm text-[var(--primary)]">
          Ver catálogo público →
        </Link>
      </Card>

      <Card>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1">
              <label className="block text-sm font-medium">Nombre del negocio</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mi Negocio"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium">URL pública (slug)</label>
              <Input
                value={slug}
                onChange={(e) => {
                  setSlug(slugify(e.target.value))
                }}
                placeholder="mi-negocio"
                required
              />
              {slugError ? <p className="text-xs text-amber-700">{slugError}</p> : null}
              {!slugError && slug && (
                <p className="text-xs text-[var(--muted-foreground)]">Tu catálogo será: /{slug}</p>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium">Descripción</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Breve descripción de tu negocio..."
              rows={3}
              className="min-h-20 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white p-3 text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-sm font-medium">WhatsApp (con código de país)</label>
            <Input
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+5491155556666"
              required
            />
            <p className="text-xs text-[var(--muted-foreground)]">
              Los clientes te contactarán por este número.
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="block text-sm font-medium">Logo</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm"
              />
              {logoPreview && (
                <img
                  src={logoPreview}
                  alt="Logo actual"
                  className="mt-2 h-20 w-20 rounded-full border object-cover"
                />
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium">Imagen de portada</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm"
              />
              {coverPreview && (
                <img
                  src={coverPreview}
                  alt="Portada actual"
                  className="mt-2 h-32 w-full max-w-xs rounded-[var(--radius-md)] border object-cover"
                />
              )}
            </div>
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-5 w-5 rounded"
            />
            <span className="text-sm">Catálogo activo (visible públicamente)</span>
          </label>

          {error ? <p className="text-sm text-red-700">{error}</p> : null}

          <div className="flex gap-2">
            <Button type="submit" disabled={saving}>
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
