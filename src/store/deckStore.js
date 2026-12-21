import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { userStorage } from '../services/userStorage'
import { canAddCard } from '../utils/formats'

// Deck shape: { id, name, format, createdAt, cards: { [scryfallId]: { card, quantity } } }
export const useDeckStore = create(
  persist(
    (set, get) => ({
      decks: [],

      createDeck: (name, format) => {
        const id = crypto.randomUUID()
        set((s) => ({ decks: [...s.decks, { id, name, format, createdAt: new Date().toISOString(), cards: {} }] }))
        return id
      },
      deleteDeck: (id) => set((s) => ({ decks: s.decks.filter((d) => d.id !== id) })),

      // Helper: replace one deck's cards via an updater function.
      _updateCards: (deckId, fn) =>
        set((s) => ({ decks: s.decks.map((d) => (d.id === deckId ? { ...d, cards: fn(d.cards) } : d)) })),

      addCard: (deckId, card) => {
        const deck = get().decks.find((d) => d.id === deckId)
        if (!deck || !canAddCard(deck, card)) return
        get()._updateCards(deckId, (cards) => ({
          ...cards,
          [card.id]: { card, quantity: (cards[card.id]?.quantity ?? 0) + 1 },
        }))
      },
      setBracket: (deckId, bracket) =>
        set((s) => ({ decks: s.decks.map((d) => (d.id === deckId ? { ...d, bracket } : d)) })),
      setCommander: (deckId, cardId) =>
        set((s) => ({ decks: s.decks.map((d) => (d.id === deckId ? { ...d, commanderId: cardId } : d)) })),

      removeCard: (deckId, cardId) => {
        const deck = get().decks.find((d) => d.id === deckId)
        if (deck?.commanderId === cardId && deck.cards[cardId].quantity === 1) get().setCommander(deckId, null)
        get()._updateCards(deckId, (cards) => {
          const next = { ...cards }
          if (next[cardId].quantity > 1) next[cardId] = { ...next[cardId], quantity: next[cardId].quantity - 1 }
          else delete next[cardId]
          return next
        })
      },
    }),
    { name: 'ck-decks', storage: userStorage },
  ),
)
