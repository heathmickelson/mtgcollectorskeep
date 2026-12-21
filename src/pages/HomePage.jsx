import { useAuthStore } from '../store/authStore'

// Phase 2 adds collection value, CSV import, and folders here.
export default function HomePage() {
  const user = useAuthStore((s) => s.user)
  return <h2>Hello, {user.username}!</h2>
}
