import { create } from 'zustand'
import { supabase, db } from '../services/supabase'
import * as api from '../services/api'
import { useCollectionStore } from './collectionStore'
import { useDeckStore } from './deckStore'
import { useSyncStore, setReload } from './syncStore'

// Supabase Auth keeps the session (in localStorage) and refreshes it for us.
// This store mirrors who is logged in, for components to read.
export const useAuthStore = create(() => ({
  user: null, // { id, email, name }
  ready: false, // false until we know whether a saved session exists (and its data is loaded)
}))

// Each returns an error message, or null on success.
export async function signIn(email, password) {
  const { error } = await db().auth.signInWithPassword({ email, password })
  return error?.message ?? null
}

// Returns { error } or { needsConfirmation }. If "Confirm email" is on in Supabase
// (the default), signUp gives no session until the user clicks the emailed link.
export async function signUp(email, password, name) {
  const { data, error } = await db().auth.signUp({ email, password, options: { data: { name } } })
  if (error) return { error: error.message }
  return { needsConfirmation: !data.session }
}

export const signOut = () => db().auth.signOut()

// ---- Session listener ----

const toUser = (u) => u && { id: u.id, email: u.email, name: u.user_metadata?.name || u.email.split('@')[0] }
const userStores = [useCollectionStore, useDeckStore]

async function loadUserData() {
  try {
    const data = await api.fetchAll()
    userStores.forEach((s) => s.getState().hydrate(data))
  } catch (err) {
    useSyncStore.setState({ error: `Couldn't load your data: ${err.message}` })
  }
}
setReload(loadUserData)

if (supabase) {
  // Fires once at startup (INITIAL_SESSION) and again on every sign in / sign out / token refresh.
  supabase.auth.onAuthStateChange((_event, session) => {
    const user = toUser(session?.user ?? null)
    const prevId = useAuthStore.getState().user?.id
    if (!user) {
      userStores.forEach((s) => s.getState().reset())
      useAuthStore.setState({ user: null, ready: true })
    } else if (user.id !== prevId) {
      // New user: load their data. setTimeout because Supabase warns against awaiting
      // other Supabase calls inside this callback (it can deadlock).
      useAuthStore.setState({ user })
      setTimeout(() => loadUserData().then(() => useAuthStore.setState({ ready: true })), 0)
    } else {
      useAuthStore.setState({ user }) // same user, e.g. token refresh: nothing to reload
    }
  })
} else {
  useAuthStore.setState({ ready: true }) // not configured: LoginPage shows setup instructions
}
