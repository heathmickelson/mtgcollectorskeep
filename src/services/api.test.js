import { describe, it, expect } from 'vitest'
import { entryFromRow, entryToRow, decksFromRows } from './api'

describe('api row mapping', () => {
  it('round-trips a collection entry', () => {
    const entry = {
      id: '1', key: 'abc:foil', scryfallId: 'abc', foil: true, quantity: 2, name: 'Forest', setCode: 'DDL',
      setName: 'Duel Decks', collectorNumber: '78', rarity: 'common', condition: 'near_mint', language: 'en',
      purchasePrice: 0.12, folderId: 'f1', card: { id: 'abc' }, dateAdded: '2024-01-01',
    }
    expect(entryFromRow(entryToRow(entry, 'user'))).toEqual(entry)
  })

  it('nests deck cards under their deck', () => {
    const decks = decksFromRows(
      [{ id: 'd1', name: 'Elves', format: 'modern', commander_id: null, bracket: null, created_at: 'x' }],
      [{ deck_id: 'd1', scryfall_id: 'c1', quantity: 4, card: { id: 'c1' } }],
    )
    expect(decks[0].cards.c1).toEqual({ card: { id: 'c1' }, quantity: 4 })
  })
})
