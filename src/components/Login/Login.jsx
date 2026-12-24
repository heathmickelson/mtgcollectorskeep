import { useState } from 'react'
import { useNavigate } from 'react-router'
import { signIn, signUp } from '../../store/authStore'
import './Login.css'

// Small email + password form with a "Create account" toggle.
export default function Login() {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const isSignup = mode === 'signup'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    if (!email.trim() || !password) return setError('Enter an email and password.')
    if (isSignup && password.length < 6) return setError('Password must be at least 6 characters.')

    setBusy(true)
    if (isSignup) {
      const result = await signUp(email.trim(), password, name.trim())
      setBusy(false)
      if (result.error) return setError(result.error)
      if (result.needsConfirmation) {
        setInfo('Check your email to confirm your account, then log in.')
        return setMode('signin')
      }
    } else {
      const err = await signIn(email.trim(), password)
      setBusy(false)
      if (err) return setError(err)
    }
    navigate('/')
  }

  return (
    <form className="login" onSubmit={handleSubmit}>
      {isSignup && (
        <label className="login__field">
          Display name
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
        </label>
      )}
      <label className="login__field">
        Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
      </label>
      <label className="login__field">
        Password
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={isSignup ? 'new-password' : 'current-password'} />
      </label>
      {error && <p className="login__error" role="alert">{error}</p>}
      {info && <p className="login__info">{info}</p>}
      <button type="submit" className="login__submit" disabled={busy}>
        {busy ? 'Please wait…' : isSignup ? 'Create account' : 'Log in'}
      </button>
      <button type="button" className="login__switch" onClick={() => setMode(isSignup ? 'signin' : 'signup')}>
        {isSignup ? 'Have an account? Log in' : 'New here? Create an account'}
      </button>
    </form>
  )
}
