import { useMemo, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'
import { Input } from '../../components/ui/Input.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { useToast } from '../../hooks/useToast.js'
import { hasSupabaseEnv, getEnv } from '../../lib/env.js'
import { supabase } from '../../lib/supabase.js'

export function LoginPage() {
  const { isAuthenticated } = useAuth()
  const toast = useToast()
  const location = useLocation()
  const navigate = useNavigate()
  const env = getEnv()
  const [mode, setMode] = useState('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const redirectTo = useMemo(() => location.state?.from || '/dashboard', [location.state])

  if (isAuthenticated) return <Navigate to="/dashboard" replace />

  async function handlePasswordLogin(event) {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!supabase) {
      setError('Configura las variables de Supabase para autenticar.')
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

    setLoading(true)
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    setLoading(false)

    if (signInError) {
      setError(signInError.message)
      toast.error('No se pudo iniciar sesión.')
      return
    }

    toast.success('Sesión iniciada correctamente.')
    navigate(redirectTo, { replace: true })
  }

  async function handleMagicLink(event) {
    event.preventDefault()
    setError('')
    setSuccessMessage('')

    if (!supabase) {
      setError('Configura las variables de Supabase para autenticar.')
      toast.error('Faltan variables de entorno de Supabase.')
      return
    }

    if (!email.includes('@')) {
      setError('Ingresa un email válido.')
      return
    }

    setLoading(true)
    const { error: otpError } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })
    setLoading(false)

    if (otpError) {
      setError(otpError.message)
      toast.error('No se pudo enviar el enlace mágico.')
      return
    }

    setSuccessMessage('Enlace mágico enviado. Revisa tu correo para ingresar.')
    toast.success('Enlace mágico enviado.')
  }

  return (
    <div className="w-full max-w-md space-y-4">
      <Card>
        <h1 className="font-display text-3xl">CatálogoYa</h1>
        <p className="mt-2 text-sm text-[var(--muted-foreground)]">
          Accede a tu panel para administrar tu catálogo.
        </p>
        <p className="mt-1 text-sm text-[var(--muted-foreground)]">
          ¿Primera vez?{' '}
          <Link className="font-semibold text-[var(--primary)]" to="/signup">
            Crear cuenta
          </Link>
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2 rounded-[var(--radius-md)] bg-gray-100 p-1">
          <Button
            variant={mode === 'password' ? 'primary' : 'outline'}
            className="w-full"
            onClick={() => setMode('password')}
          >
            Email + clave
          </Button>
          <Button
            variant={mode === 'magic' ? 'primary' : 'outline'}
            className="w-full"
            onClick={() => setMode('magic')}
          >
            Enlace mágico
          </Button>
        </div>

        <form className="mt-4 space-y-3" onSubmit={mode === 'password' ? handlePasswordLogin : handleMagicLink}>
          <Input
            placeholder="correo@negocio.com"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          {mode === 'password' ? (
            <Input
              placeholder="********"
              type="password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          ) : null}

          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {successMessage ? <p className="text-sm text-green-700">{successMessage}</p> : null}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? 'Procesando...' : mode === 'password' ? 'Entrar al panel' : 'Enviar enlace'}
          </Button>
        </form>
      </Card>

      <Card className="space-y-2">
        <p className="text-xs text-[var(--muted-foreground)]">
          Variables Supabase detectadas: {hasSupabaseEnv() ? 'si' : 'no'}
        </p>
        {!hasSupabaseEnv() ? (
          <p className="text-xs text-amber-700">
            Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` para activar auth real.
          </p>
        ) : (
          <p className="text-xs text-green-700">Cliente Supabase listo.</p>
        )}
        <p className="text-xs text-[var(--muted-foreground)] break-all">{env.supabaseUrl || 'Sin URL'}</p>
        <Link className="text-sm font-semibold text-[var(--primary)]" to="/signup">
          Crear cuenta
        </Link>
      </Card>
    </div>
  )
}
