import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Mock auth: any non-empty username/password "logs in".
// persist() saves state to localStorage so a refresh keeps you logged in.
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (username) => set({ user: { username } }),
      logout: () => set({ user: null }),
    }),
    { name: 'ck-auth' },
  ),
)
