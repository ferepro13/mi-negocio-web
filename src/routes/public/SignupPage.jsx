import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { supabase } from '../../lib/supabase.js'

export function SignupPage() {
  const { isAuthenticated } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  if (isAuthenticated) return <Navigate to="/onboarding" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!supabase) {
      setError('Configura las variables de Supabase para registrarte.')
      toast.error('Faltan variables de entorno de Supabase.')
      return
    }

    if (!email.includes('@')) {
      setError('Ingresa un email válido.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }
    if (!/^\+?\d{8,15}$/.test(phone.trim())) {
      setError('Teléfono debe incluir código de país y solo números.')
      return
    }

    setLoading(true)
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          phone: phone.trim(),
        },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })
    setLoading(false)

    if (signUpError) {
      setError(signUpError.message)
      toast.error('No se pudo crear la cuenta.')
      return
    }

    if (data.session) {
      toast.success('Cuenta creada. Completa el onboarding.')
      navigate('/onboarding', { replace: true })
      return
    }

    setSuccessMessage('Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión.')
    toast.success('Cuenta creada.')
  }

  return (
    <div className="w-full max-w-md space-y-4">
      <Card>
        <h1 className="font-display text-3xl">Crear cuenta</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Regístrate para crear tu negocio y publicar tu catálogo.
        </p>

        <form className="mt-4 space-y-3" onSubmit={handleSubmit}>
          <Input
            placeholder="correo@negocio.com"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <Input
            placeholder="********"
            type="password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <Input
            placeholder="+5356561510"
            required
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />

          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {successMessage ? <p className="text-sm text-green-700">{successMessage}</p> : null}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? 'Creando...' : 'Crear cuenta'}
          </Button>
        </form>
      </Card>

      <Card className="space-y-2">
        <p className="text-sm text-[var(--muted-foreground)]">
          ¿Ya tienes cuenta?{' '}
          <Link className="font-semibold text-[var(--primary)]" to="/login">
            Inicia sesión
          </Link>
        </p>
      </Card>
    </div>
  )
}

