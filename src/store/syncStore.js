import { create } from 'zustand'

// Shared "saving failed" state, shown by the SyncBanner component.
export const useSyncStore = create(() => ({ error: null }))
export const clearSyncError = () => useSyncStore.setState({ error: null })

// authStore registers how to reload everything from the server (avoids a circular import).
let reload = async () => {}
export const setReload = (fn) => { reload = fn }

// Stores update the screen first ("optimistic update"), then save to the server.
// sync() runs that save. If it fails, it shows the error and reloads from the server
// so the screen goes back to what was really saved. Returns true on success.
export async function sync(write) {
  try {
    await write
    return true
  } catch (err) {
    console.error(err)
    useSyncStore.setState({ error: `Couldn't save: ${err.message}` })
    await reload()
    return false
  }
}
