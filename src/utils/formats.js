// key = Scryfall legality key. size = target deck size. maxCopies = per card name (basics exempt).
// hasCommander = deck is led by a commander whose color identity limits the other cards.
export const FORMATS = [
  { key: 'commander', label: 'Commander', size: 100, maxCopies: 1, hasCommander: true },
  { key: 'standard', label: 'Standard', size: 60, maxCopies: 4 },
  { key: 'brawl', label: 'Brawl', size: 100, maxCopies: 1, hasCommander: true },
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

// Commander: legendary creature. Brawl also allows legendary planeswalkers.
export function canBeCommander(card, formatKey) {
  const t = card?.typeLine ?? ''
  if (!t.includes('Legendary')) return false
  return t.includes('Creature') || (formatKey === 'brawl' && t.includes('Planeswalker'))
}

export const getCommander = (deck) => deck.cards[deck.commanderId]?.card ?? null

// Commander's color identity (array like ['G','U']), or null if the deck has no commander.
export const deckIdentity = (deck) => getCommander(deck)?.colorIdentity ?? null

// True if every color of the card is in the commander's identity (or there's no commander yet).
export function fitsIdentity(deck, card) {
  const identity = deckIdentity(deck)
  if (!identity) return true
  return (card.colorIdentity ?? []).every((c) => identity.includes(c))
}

// Copies of this card name already in the deck (different printings count together).
export const copiesInDeck = (deck, card) =>
  Object.values(deck.cards).filter((c) => c.card.name === card.name).reduce((n, c) => n + c.quantity, 0)

// Why a card can't be added, or null if it can. Used for disabling buttons + tooltips.
export function addBlockReason(deck, card) {
  if (!fitsIdentity(deck, card)) return "Outside your commander's color identity"
  if (isBasicLand(card)) return null
  const max = deck.format === 'vintage' && card.legalities?.vintage === 'restricted' ? 1 : getFormat(deck.format).maxCopies
  return copiesInDeck(deck, card) >= max ? `Max ${max} cop${max === 1 ? 'y' : 'ies'}` : null
}

export const canAddCard = (deck, card) => !addBlockReason(deck, card)

export const deckCount = (deck) => Object.values(deck.cards).reduce((n, c) => n + c.quantity, 0)
