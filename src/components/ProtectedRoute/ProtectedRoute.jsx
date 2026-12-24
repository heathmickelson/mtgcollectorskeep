import { Navigate, Outlet } from 'react-router'
import { useAuthStore } from '../../store/authStore'

// Wraps private routes: wait for Supabase to restore the session, then
// render the page if logged in, otherwise go to /login.
export default function ProtectedRoute() {
  const { user, ready } = useAuthStore()
  if (!ready) return <p style={{ padding: '2rem' }}>Loading…</p>
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
