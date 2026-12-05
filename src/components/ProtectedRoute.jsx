
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({
  children,
  adminOnly = false
}) {
  const { user, perfil, loading, isAdmin, erro } = useAuth()

  if (loading) {
    return <p className="status">Carregando...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (erro || !perfil) {
    return (
      <p className="status erro">
        {erro || 'Perfil não encontrado.'}
      </p>
    )
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/dashboard" replace />
  }

  return children
}
