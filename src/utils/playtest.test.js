import { describe, it, expect } from 'vitest'
import { shuffle } from './shuffle'
import { newGame, playtestReducer } from './playtest'

const deck = { cards: { a: { card: { id: 'a' }, quantity: 30 }, b: { card: { id: 'b' }, quantity: 30 } } }

describe('shuffle', () => {
  it('keeps the same items', () => {
    const arr = [1, 2, 3, 4, 5]
    expect(shuffle(arr).sort()).toEqual(arr)
  })
})

describe('playtestReducer', () => {
  it('starts with 7 in hand and 53 in library', () => {
    const s = newGame(deck)
    expect(s.hand).toHaveLength(7)
    expect(s.library).toHaveLength(53)
  })
  it('plays, taps, and untaps on next turn', () => {
    let s = newGame(deck)
    const uid = s.hand[0].uid
    s = playtestReducer(s, { type: 'play', uid })
    s = playtestReducer(s, { type: 'tap', uid })
    expect(s.battlefield[0].tapped).toBe(true)
    s = playtestReducer(s, { type: 'nextTurn' })
    expect(s.battlefield[0].tapped).toBe(false)
    expect(s.hand).toHaveLength(7) // 6 after playing + 1 drawn
  })
})

describe('commander playtest', () => {
  it('puts the commander in the command zone, not the library', () => {
    const s = newGame({ ...deck, commanderId: 'c', cards: { ...deck.cards, c: { card: { id: 'c' }, quantity: 1 } } })
    expect(s.command.map((c) => c.uid)).toEqual(['c-0'])
    expect(s.library.length + s.hand.length).toBe(60)
    expect(playtestReducer(s, { type: 'play', uid: 'c-0' }).battlefield[0].uid).toBe('c-0')
  })
})
