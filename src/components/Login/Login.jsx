import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuthStore } from '../../store/authStore'
import './Login.css'

// Small login form. First login with a new username creates the account.
export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!username.trim() || !password) {
      setError('Enter a username and password.')
      return
    }
    const loginError = await login(username, password)
    if (loginError) setError(loginError)
    else navigate('/')
  }

  return (
    <form className="login" onSubmit={handleSubmit}>
      <label className="login__field">
        Username
        <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
      </label>
      <label className="login__field">
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
      </label>
      {error && <p className="login__error" role="alert">{error}</p>}
      <button type="submit" className="login__submit">Log in</button>
    </form>
  )
}
