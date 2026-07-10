import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth.js'
import { LoadingState } from '../ui/LoadingState.jsx'

export function ProtectedRoute({ children }) {
  const location = useLocation()
  const { loading, isAuthenticated } = useAuth()

  if (loading) return <LoadingState label="Validando sesión..." />
  if (isAuthenticated) return children

  return <Navigate to="/login" state={{ from: location.pathname }} replace />
}
