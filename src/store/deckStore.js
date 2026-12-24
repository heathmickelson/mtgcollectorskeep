import { create } from 'zustand'
import * as api from '../services/api'
import { sync } from './syncStore'
import { canAddCard } from '../utils/formats'

// In-memory copy of the user's decks, loaded from Supabase at login (authStore).
// Deck shape: { id, name, format, commanderId, bracket, createdAt, cards: { [scryfallId]: { card, quantity } } }

// createDeck returns right away so the app can open the new deck, but the database insert
// may still be running. Card saves wait on this promise so they never reference a deck
// row that doesn't exist yet (deck_cards.deck_id is a foreign key).
const deckSaved = {}
const afterDeckSaved = (deckId, fn) => (deckSaved[deckId] ?? Promise.resolve()).then(fn)

export const useDeckStore = create((set, get) => ({
  decks: [],

  hydrate: ({ decks }) => set({ decks }),
  reset: () => set({ decks: [] }),

  createDeck: (name, format) => {
    const deck = { id: crypto.randomUUID(), name, format, commanderId: null, bracket: null, createdAt: new Date().toISOString(), cards: {} }
    set((s) => ({ decks: [...s.decks, deck] }))
    deckSaved[deck.id] = api.insertDeck(deck)
    sync(deckSaved[deck.id])
    return deck.id
  },
  deleteDeck: (id) => {
    set((s) => ({ decks: s.decks.filter((d) => d.id !== id) }))
    sync(afterDeckSaved(id, () => api.deleteDeck(id))) // deck_cards rows go too (ON DELETE CASCADE)
  },

  // Change a deck's fields locally and in the database. patch: { bracket } or { commanderId }.
  _updateDeck: (deckId, patch) => {
    set((s) => ({ decks: s.decks.map((d) => (d.id === deckId ? { ...d, ...patch } : d)) }))
    sync(afterDeckSaved(deckId, () => api.updateDeck(deckId, patch)))
  },
  setBracket: (deckId, bracket) => get()._updateDeck(deckId, { bracket }),
  setCommander: (deckId, cardId) => get()._updateDeck(deckId, { commanderId: cardId }),

  // Set one card's quantity (0 removes it) locally and in the database.
  _setQuantity: (deckId, card, quantity) => {
    set((s) => ({
      decks: s.decks.map((d) => {
        if (d.id !== deckId) return d
        const cards = { ...d.cards }
        if (quantity > 0) cards[card.id] = { card, quantity }
        else delete cards[card.id]
        return { ...d, cards }
      }),
    }))
    sync(afterDeckSaved(deckId, () => api.saveDeckCard(deckId, card, quantity)))
  },

  addCard: (deckId, card) => {
    const deck = get().decks.find((d) => d.id === deckId)
    if (!deck || !canAddCard(deck, card)) return
    get()._setQuantity(deckId, card, (deck.cards[card.id]?.quantity ?? 0) + 1)
  },
  removeCard: (deckId, cardId) => {
    const deck = get().decks.find((d) => d.id === deckId)
    const row = deck?.cards[cardId]
    if (!row) return
    if (deck.commanderId === cardId && row.quantity === 1) get().setCommander(deckId, null)
    get()._setQuantity(deckId, row.card, row.quantity - 1)
  },
}))
