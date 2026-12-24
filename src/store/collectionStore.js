import { create } from 'zustand'
import * as api from '../services/api'
import { sync } from './syncStore'

// In-memory copy of the user's collection, loaded from Supabase at login (authStore).
// Entry shape: { id, key, scryfallId, name, setCode, foil, quantity, purchasePrice, folderId, dateAdded, card }
// `key` (scryfallId + foil) is how the app finds an entry; `id` is the database row id.
const entryKey = (r) => `${r.scryfallId}${r.foil ? ':foil' : ''}`
const newId = () => crypto.randomUUID() // ids are made here so the UI can use them before the save finishes
const initial = { entries: {}, folders: [] }

export const useCollectionStore = create((set, get) => ({
  ...initial,

  hydrate: ({ entries, folders }) => set({ entries, folders }), // data from api.fetchAll()
  reset: () => set(initial), // on logout

  // rows: parsed CSV rows; cards: { scryfallId: slimCard }.
  // Re-importing the same card adds to its quantity. Binder names become folders.
  // Throws if the save fails, so CsvImport can show the error.
  importRows: async (rows, cards) => {
    const entries = { ...get().entries }
    const folders = [...get().folders]
    const newFolders = []
    const changed = new Set() // keys of entries we need to save
    const folderIdFor = (name) => {
      if (!name) return null
      let f = folders.find((x) => x.name === name)
      if (!f) {
        f = { id: newId(), name }
        folders.push(f)
        newFolders.push(f)
      }
      return f.id
    }
    for (const r of rows) {
      const key = entryKey(r)
      const existing = entries[key]
      entries[key] = existing
        ? { ...existing, quantity: existing.quantity + r.quantity, card: cards[r.scryfallId] ?? existing.card }
        : { ...r, id: newId(), key, folderId: folderIdFor(r.binder), dateAdded: new Date().toISOString(), card: cards[r.scryfallId] ?? null }
      changed.add(key)
    }
    set({ entries, folders })
    // Folders first: entries point at them (folder_id foreign key).
    const ok = await sync(api.insertFolders(newFolders).then(() => api.upsertEntries([...changed].map((k) => entries[k]))))
    if (!ok) throw new Error('Import could not be saved. Please try again.')
  },

  createFolder: (name) => {
    const folder = { id: newId(), name }
    set((s) => ({ folders: [...s.folders, folder] }))
    sync(api.insertFolders([folder]))
  },
  renameFolder: (id, name) => {
    set((s) => ({ folders: s.folders.map((f) => (f.id === id ? { ...f, name } : f)) }))
    sync(api.renameFolder(id, name))
  },
  // Deleting a folder keeps its cards; they just become unfiled (the database does the same via ON DELETE SET NULL).
  deleteFolder: (id) => {
    set((s) => ({
      folders: s.folders.filter((f) => f.id !== id),
      entries: Object.fromEntries(Object.entries(s.entries).map(([k, e]) => [k, e.folderId === id ? { ...e, folderId: null } : e])),
    }))
    sync(api.deleteFolder(id))
  },
  assignToFolder: (key, folderId) => {
    const entry = get().entries[key]
    set((s) => ({ entries: { ...s.entries, [key]: { ...entry, folderId } } }))
    sync(api.setEntryFolder(entry.id, folderId))
  },
}))
