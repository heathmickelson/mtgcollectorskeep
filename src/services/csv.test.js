import { describe, it, expect } from 'vitest'
import { parseManaBox } from './csv'

const row = 'Old Stuff,binder,Vengeance,9ED,Ninth Edition,S2,normal,uncommon,2,28368,314e7a88,0.2,FALSE,FALSE,near_mint,en,USD,2024-03-18'

describe('parseManaBox', () => {
  it('parses headerless rows by position', () => {
    const [card] = parseManaBox(row)
    expect(card).toMatchObject({ name: 'Vengeance', setCode: '9ED', quantity: 2, scryfallId: '314e7a88', binder: 'Old Stuff', foil: false })
  })

  it('parses files with a header row', () => {
    const csv = 'Name,Set code,Foil,Quantity,Scryfall ID\nForest,DDL,foil,3,abc'
    expect(parseManaBox(csv)[0]).toMatchObject({ name: 'Forest', foil: true, quantity: 3, scryfallId: 'abc' })
  })
})
