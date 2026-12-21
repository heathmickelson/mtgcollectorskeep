import { BrowserRouter, Routes, Route, Navigate } from 'react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute'
import Layout from './components/Layout/Layout'
import LoginPage from './pages/LoginPage'
import HomePage from './pages/HomePage'
import CollectionPage from './pages/CollectionPage'
import DecksPage from './pages/DecksPage'
import DeckDetailPage from './pages/DeckDetailPage'
import PlaytestPage from './pages/PlaytestPage'
import './App.css'

const queryClient = new QueryClient()

// Route tree: /login is public; everything inside ProtectedRoute requires login
// and is rendered inside Layout (header + footer).
export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="collection" element={<CollectionPage />} />
              <Route path="decks" element={<DecksPage />} />
              <Route path="decks/:id" element={<DeckDetailPage />} />
              <Route path="decks/:id/play" element={<PlaytestPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
