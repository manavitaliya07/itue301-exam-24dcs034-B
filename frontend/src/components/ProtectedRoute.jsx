import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const homeForRole = (role) => {
  if (role === 'patient') return '/book'
  if (role === 'doctor') return '/doctor'
  return '/'
}

function ProtectedRoute({ allowedRoles }) {
  const { user, token, role } = useAuth()
  const location = useLocation()

  if (!token || !user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={homeForRole(role)} replace />
  }

  return <Outlet />
}

export default ProtectedRoute
