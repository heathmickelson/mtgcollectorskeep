import { Outlet } from 'react-router'
import Header from '../Header/Header'
import Footer from '../Footer/Footer'
import SyncBanner from '../SyncBanner/SyncBanner'
import './Layout.css'

export default function Layout() {
  return (
    <div className="layout">
      <Header />
      <SyncBanner />
      <main className="layout__main">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
