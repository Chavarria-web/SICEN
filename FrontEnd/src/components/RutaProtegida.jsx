import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../AuthContext.jsx'

// Exige sesión y, opcionalmente, uno de los roles indicados
export default function RutaProtegida({ roles }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  if (roles && !roles.includes(usuario.rol)) return <Navigate to="/" replace />
  return <Outlet />
}
