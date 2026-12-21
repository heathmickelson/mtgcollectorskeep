import { describe, it, expect } from 'vitest'
import { collectionValue } from './price'

describe('collectionValue', () => {
  it('sums market price x quantity, foil-aware, with purchase fallback', () => {
    const entries = [
      { quantity: 2, foil: false, card: { priceUsd: 1, priceFoil: 5 } },
      { quantity: 1, foil: true, card: { priceUsd: 1, priceFoil: 5 } },
      { quantity: 3, foil: false, purchasePrice: 0.5, card: { priceUsd: 0 } },
    ]
    expect(collectionValue(entries)).toBeCloseTo(8.5)
  })
})
