import { NavLink, useNavigate } from 'react-router'
import { useAuthStore } from '../../store/authStore'
import './Navbar.css'

export default function Navbar() {
  const logout = useAuthStore((s) => s.logout)
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <NavLink to="/collection" className="navbar__link">View Collection</NavLink>
      <NavLink to="/decks" className="navbar__link">View Decks</NavLink>
      <button type="button" className="navbar__logout" onClick={handleLogout}>Log out</button>
    </nav>
  )
}
