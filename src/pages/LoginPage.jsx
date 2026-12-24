import { Navigate } from 'react-router'
import Login from '../components/Login/Login'
import { useAuthStore } from '../store/authStore'
import { isSupabaseConfigured } from '../services/supabase'
import './LoginPage.css'

export default function LoginPage() {
  const user = useAuthStore((s) => s.user)
  if (user) return <Navigate to="/" replace />

  return (
    <div className="login-page">
      <h1>Collectors Keep</h1>
      {isSupabaseConfigured
        ? <Login />
        : <p>Supabase isn't set up yet: copy <code>.env.example</code> to <code>.env.local</code>, add your keys, and restart <code>npm run dev</code>.</p>}
    </div>
  )
}
