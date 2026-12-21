import { Navigate, Outlet } from 'react-router'
import { useAuthStore } from '../../store/authStore'

// Wraps private routes: render children if logged in, otherwise go to /login.
export default function ProtectedRoute() {
  const user = useAuthStore((s) => s.user)
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
