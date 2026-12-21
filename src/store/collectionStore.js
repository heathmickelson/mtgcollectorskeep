import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { userStorage } from '../services/userStorage'

// One entry per printing + foil. Shape:
// { key, scryfallId, name, setCode, foil, quantity, purchasePrice, folderId, dateAdded, card }
const entryKey = (r) => `${r.scryfallId}${r.foil ? ':foil' : ''}`
const newId = () => crypto.randomUUID()

export const useCollectionStore = create(
  persist(
    (set) => ({
      entries: {},
      folders: [], // [{ id, name }]

      // rows: parsed CSV rows; cards: { scryfallId: slimCard }.
      // Re-importing the same card adds to its quantity. Binder names become folders.
      importRows: (rows, cards) =>
        set((state) => {
          const entries = { ...state.entries }
          const folders = [...state.folders]
          const folderIdFor = (name) => {
            if (!name) return null
            let f = folders.find((x) => x.name === name)
            if (!f) folders.push((f = { id: newId(), name }))
            return f.id
          }
          for (const r of rows) {
            const key = entryKey(r)
            const existing = entries[key]
            entries[key] = existing
              ? { ...existing, quantity: existing.quantity + r.quantity, card: cards[r.scryfallId] ?? existing.card }
              : { ...r, key, folderId: folderIdFor(r.binder), dateAdded: new Date().toISOString(), card: cards[r.scryfallId] ?? null }
          }
          return { entries, folders }
        }),

      createFolder: (name) => set((s) => ({ folders: [...s.folders, { id: newId(), name }] })),
      renameFolder: (id, name) =>
        set((s) => ({ folders: s.folders.map((f) => (f.id === id ? { ...f, name } : f)) })),
      // Deleting a folder keeps its cards; they just become unfiled.
      deleteFolder: (id) =>
        set((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          entries: Object.fromEntries(
            Object.entries(s.entries).map(([k, e]) => [k, e.folderId === id ? { ...e, folderId: null } : e]),
          ),
        })),
      assignToFolder: (key, folderId) =>
        set((s) => ({ entries: { ...s.entries, [key]: { ...s.entries[key], folderId } } })),
    }),
    { name: 'ck-collection', storage: userStorage },
  ),
)
