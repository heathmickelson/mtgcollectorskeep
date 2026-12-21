import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { verifyOrRegister } from '../services/accounts'
import { setStorageUser } from '../services/userStorage'
import { useCollectionStore } from './collectionStore'
import { useDeckStore } from './deckStore'

const userStores = [useCollectionStore, useDeckStore]

// persist() keeps you logged in across refreshes.
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,

      // Returns an error message, or null on success.
      login: async (username, password) => {
        const name = username.trim().toLowerCase()
        const error = await verifyOrRegister(name, password)
        if (error) return error
        setStorageUser(name)
        set({ user: { username: name } })
        userStores.forEach((s) => s.persist.rehydrate()) // load this user's saved data
        return null
      },

      logout: () => {
        setStorageUser(null) // first, so the reset below isn't saved over the user's data
        set({ user: null })
        userStores.forEach((s) => s.setState(s.getInitialState(), true))
      },
    }),
    { name: 'ck-auth' },
  ),
)
