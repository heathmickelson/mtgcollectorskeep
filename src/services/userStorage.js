import { createJSONStorage } from 'zustand/middleware'

// Per-user localStorage for Zustand persist. Every key is prefixed with the
// logged-in username, e.g. "ck-collection:alice". Swap this file for API calls
// when a real server exists.

// Read the saved login directly so stores created at startup use the right user.
let currentUser = (() => {
  try { return JSON.parse(localStorage.getItem('ck-auth'))?.state?.user?.username ?? null } catch { return null }
})()

export const setStorageUser = (username) => { currentUser = username }

const scoped = (key) => `${key}:${currentUser}`

export const userStorage = createJSONStorage(() => ({
  getItem: (key) => {
    if (!currentUser) return null
    const value = localStorage.getItem(scoped(key))
    if (value !== null) return value
    // One-time migration: data saved before per-user storage goes to the first user who logs in.
    const legacy = localStorage.getItem(key)
    if (legacy !== null) localStorage.removeItem(key)
    return legacy
  },
  // While logged out, writes are ignored, so clearing the screen can't wipe anyone's data.
  setItem: (key, value) => { if (currentUser) localStorage.setItem(scoped(key), value) },
  removeItem: (key) => { if (currentUser) localStorage.removeItem(scoped(key)) },
}))
