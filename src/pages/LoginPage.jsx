import { Navigate } from 'react-router'
import Login from '../components/Login/Login'
import { useAuthStore } from '../store/authStore'
import './LoginPage.css'

export default function LoginPage() {
  const user = useAuthStore((s) => s.user)
  if (user) return <Navigate to="/" replace />

  return (
    <div className="login-page">
      <h1>Collectors Keep</h1>
      <Login />
    </div>
  )
}
