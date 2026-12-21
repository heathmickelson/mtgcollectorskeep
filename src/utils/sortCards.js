import { entryPrice } from './price'

export const SORT_OPTIONS = [
  { value: 'price', label: 'Price (high → low)' },
  { value: 'name', label: 'Name (A → Z)' },
  { value: 'set', label: 'Set (newest first)' },
  { value: 'added', label: 'Date added (newest first)' },
]

const compare = {
  price: (a, b) => entryPrice(b) - entryPrice(a),
  name: (a, b) => a.name.localeCompare(b.name),
  set: (a, b) => (b.card?.releasedAt ?? '').localeCompare(a.card?.releasedAt ?? ''),
  added: (a, b) => b.dateAdded.localeCompare(a.dateAdded),
}

// Returns a new sorted array (never mutates the input). Ties fall back to name.
export function sortCards(entries, by) {
  return [...entries].sort((a, b) => compare[by](a, b) || compare.name(a, b))
}
