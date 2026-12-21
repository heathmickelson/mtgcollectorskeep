import { Link } from 'react-router'
import Navbar from '../Navbar/Navbar'
import './Header.css'

export default function Header() {
  return (
    <header className="header">
      <Link to="/" className="header__brand">Collectors Keep</Link>
      <Navbar />
    </header>
  )
}
