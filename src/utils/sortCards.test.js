import { describe, it, expect } from 'vitest'
import { sortCards } from './sortCards'

const e = (name, price, releasedAt, dateAdded) => ({ name, quantity: 1, dateAdded, card: { priceUsd: price, releasedAt } })
const list = [e('B', 1, '2001-01-01', '2024-01-02'), e('A', 5, '1999-01-01', '2024-01-01'), e('C', 3, '2010-01-01', '2024-01-03')]
const names = (by) => sortCards(list, by).map((x) => x.name).join('')

describe('sortCards', () => {
  it('sorts by each option', () => {
    expect(names('price')).toBe('ACB')
    expect(names('name')).toBe('ABC')
    expect(names('set')).toBe('CBA')
    expect(names('added')).toBe('CBA')
  })
})
