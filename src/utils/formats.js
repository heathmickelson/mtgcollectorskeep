// key = Scryfall legality key. size = target deck size. maxCopies = per card name (basics exempt).
export const FORMATS = [
  { key: 'commander', label: 'Commander', size: 100, maxCopies: 1 },
  { key: 'standard', label: 'Standard', size: 60, maxCopies: 4 },
  { key: 'brawl', label: 'Brawl', size: 100, maxCopies: 1 },
  { key: 'pauper', label: 'Pauper', size: 60, maxCopies: 4 },
  { key: 'modern', label: 'Modern', size: 60, maxCopies: 4 },
  { key: 'premodern', label: 'Premodern', size: 60, maxCopies: 4 },
  { key: 'pioneer', label: 'Pioneer', size: 60, maxCopies: 4 },
  { key: 'legacy', label: 'Legacy', size: 60, maxCopies: 4 },
  { key: 'vintage', label: 'Vintage', size: 60, maxCopies: 4 },
]

export const getFormat = (key) => FORMATS.find((f) => f.key === key) ?? FORMATS[0]

export const isLegal = (card, formatKey) =>
  ['legal', 'restricted'].includes(card?.legalities?.[formatKey])

const isBasicLand = (card) => /Basic.*Land/.test(card?.typeLine ?? '')

// Copies of this card name already in the deck (different printings count together).
export const copiesInDeck = (deck, card) =>
  Object.values(deck.cards).filter((c) => c.card.name === card.name).reduce((n, c) => n + c.quantity, 0)

export function canAddCard(deck, card) {
  if (isBasicLand(card)) return true
  const max = deck.format === 'vintage' && card.legalities?.vintage === 'restricted' ? 1 : getFormat(deck.format).maxCopies
  return copiesInDeck(deck, card) < max
}

export const deckCount = (deck) => Object.values(deck.cards).reduce((n, c) => n + c.quantity, 0)
