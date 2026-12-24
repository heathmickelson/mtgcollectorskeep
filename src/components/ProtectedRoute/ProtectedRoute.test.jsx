import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router'
import ProtectedRoute from './ProtectedRoute'
import { useAuthStore } from '../../store/authStore'

const renderAt = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/login" element={<p>login page</p>} />
        <Route element={<ProtectedRoute />}>
          <Route index element={<p>secret</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )

describe('ProtectedRoute', () => {
  it('redirects to /login when logged out', () => {
    useAuthStore.setState({ user: null, ready: true })
    renderAt()
    expect(screen.getByText('login page')).toBeInTheDocument()
  })

  it('renders the page when logged in', () => {
    useAuthStore.setState({ user: { id: '1', name: 'a' }, ready: true })
    renderAt()
    expect(screen.getByText('secret')).toBeInTheDocument()
  })
})
