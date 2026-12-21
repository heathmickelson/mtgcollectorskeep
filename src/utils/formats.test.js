import { describe, it, expect } from 'vitest'
import { canAddCard, canBeCommander } from './formats'

const bolt = { id: '1', name: 'Bolt', typeLine: 'Instant', legalities: {} }
const forest = { id: '2', name: 'Forest', typeLine: 'Basic Land — Forest', legalities: {} }
const deck = (format, cards) => ({ format, cards })

describe('canAddCard', () => {
  it('enforces singleton in Commander but allows basics', () => {
    const d = deck('commander', { 1: { card: bolt, quantity: 1 }, 2: { card: forest, quantity: 30 } })
    expect(canAddCard(d, bolt)).toBe(false)
    expect(canAddCard(d, forest)).toBe(true)
  })
  it('allows up to 4 in 60-card formats', () => {
    expect(canAddCard(deck('modern', { 1: { card: bolt, quantity: 3 } }), bolt)).toBe(true)
    expect(canAddCard(deck('modern', { 1: { card: bolt, quantity: 4 } }), bolt)).toBe(false)
  })
})

describe('commander + color identity', () => {
  const atraxa = { id: 'c', name: 'Atraxa', typeLine: 'Legendary Creature — Phyrexian', colorIdentity: ['W', 'U', 'B', 'G'], legalities: {} }
  const redCard = { id: 'r', name: 'Shock', typeLine: 'Instant', colorIdentity: ['R'], legalities: {} }
  const blueCard = { id: 'u', name: 'Opt', typeLine: 'Instant', colorIdentity: ['U'], legalities: {} }
  const d = { format: 'commander', commanderId: 'c', cards: { c: { card: atraxa, quantity: 1 } } }

  it('identifies commander-eligible cards', () => {
    expect(canBeCommander(atraxa, 'commander')).toBe(true)
    expect(canBeCommander(redCard, 'commander')).toBe(false)
  })
  it('blocks cards outside the identity', () => {
    expect(canAddCard(d, redCard)).toBe(false)
    expect(canAddCard(d, blueCard)).toBe(true)
  })
})
