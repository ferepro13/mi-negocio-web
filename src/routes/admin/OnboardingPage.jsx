import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Card } from '../../components/ui/Card.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { createBusinessWithCatalog, getMyBusiness } from '../../lib/onboardingApi.js'
import { isValidSlug, slugify } from '../../lib/slug.js'
import { supabase } from '../../lib/supabase.js'

export function OnboardingPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const toast = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [existingBusiness, setExistingBusiness] = useState(null)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)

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
        setExistingBusiness(result.data)
      }
      setLoading(false)
    }

    load()
    return () => {
      mounted = false
    }
  }, [user])

  const slugError = useMemo(() => {
    if (!slug) return 'El slug es requerido.'
    if (!isValidSlug(slug)) return 'Usa 4-50 caracteres: minúsculas, números y guiones.'
    return ''
  }, [slug])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!user) {
      setError('No hay sesión activa.')
      toast.error('No hay sesión activa.')
      return
    }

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
    const result = await createBusinessWithCatalog({
      ownerId: user.id,
      name: name.trim(),
      slug: slug.trim(),
      whatsapp: whatsapp.trim(),
    })
    setSaving(false)

    if (result.error) {
      if (result.error.code === '23505') {
        setError('Este slug ya está en uso. Elige otro.')
        toast.error('Slug ya en uso.')
      } else {
        setError(result.error.message)
        toast.error('No se pudo crear el negocio.')
      }
      return
    }

    toast.success('Negocio y catálogo principal creados.')
    if (supabase) {
      try {
        await supabase.functions.invoke('notify_onboarding_complete', {
          body: {
            origin: window.location.origin,
            owner_email: user.email,
            owner_phone: user.user_metadata?.phone,
            business_name: name.trim(),
            business_slug: slug.trim(),
            business_whatsapp: whatsapp.trim(),
          },
        })
      } catch {
        // Notificación no bloqueante
      }
    }
    navigate('/dashboard', { replace: true })
  }

  if (loading) {
    return (
      <Card>
        <p className="text-sm text-[var(--muted-foreground)]">Cargando estado del onboarding...</p>
      </Card>
    )
  }

  if (existingBusiness && existingBusiness.is_active !== false) return <Navigate to="/dashboard" replace />
  if (existingBusiness?.is_active === false) {
    return (
      <Card>
        <h1 className="font-display text-2xl">Cuenta suspendida</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Tu negocio está suspendido. Contacta al soporte para reactivarlo.
        </p>
      </Card>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card className="md:col-span-2">
        <h1 className="font-display text-2xl">Onboarding de negocio</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Completa estos datos para crear tu negocio y su catálogo principal.
        </p>
      </Card>

      <Card className="space-y-3">
        <form className="space-y-3" onSubmit={handleSubmit}>
          <Input
            placeholder="Nombre del negocio"
            value={name}
            onChange={(event) => {
              const nextName = event.target.value
              setName(nextName)
              if (!slugTouched) setSlug(slugify(nextName))
            }}
            required
          />
          <Input
            placeholder="slug-negocio"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true)
              setSlug(slugify(event.target.value))
            }}
            required
          />
          {slugError ? <p className="text-xs text-amber-700">{slugError}</p> : null}
          <Input
            placeholder="+5491155556666"
            value={whatsapp}
            onChange={(event) => setWhatsapp(event.target.value)}
            required
          />

          {error ? <p className="text-sm text-red-700">{error}</p> : null}

          <Button type="submit" disabled={saving}>
            {saving ? 'Creando negocio...' : 'Crear negocio y catálogo'}
          </Button>
        </form>
      </Card>
    </div>
  )
}
