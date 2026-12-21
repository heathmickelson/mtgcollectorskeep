import { shuffle } from './shuffle'

// Expand { id: { card, quantity } } into one object per physical card, each with a unique uid.
export const buildLibrary = (deck) =>
  Object.values(deck.cards).flatMap(({ card, quantity }) =>
    Array.from({ length: quantity }, (_, i) => ({ uid: `${card.id}-${i}`, card, tapped: false })))

const HAND_SIZE = 7

// Fresh game: commander (if any) goes to the command zone, the rest is shuffled, draw 7.
export function newGame(deck, mulligans = 0) {
  const all = buildLibrary(deck)
  const cmdUid = deck.commanderId ? `${deck.commanderId}-0` : null
  const command = all.filter((c) => c.uid === cmdUid)
  const library = shuffle(all.filter((c) => c.uid !== cmdUid))
  return { library: library.slice(HAND_SIZE), hand: library.slice(0, HAND_SIZE), command, battlefield: [], mulligans, turn: 1 }
}

const draw = (s, n = 1) => ({ ...s, hand: [...s.hand, ...s.library.slice(0, n)], library: s.library.slice(n) })
const untapAll = (list) => list.map((c) => ({ ...c, tapped: false }))

// Reducer for useReducer: every action returns a new state object.
export function playtestReducer(state, action) {
  switch (action.type) {
    case 'reset': return newGame(action.deck)
    case 'mulligan': return newGame(action.deck, state.mulligans + 1)
    case 'draw': return draw(state)
    case 'nextTurn': return draw({ ...state, turn: state.turn + 1, battlefield: untapAll(state.battlefield) })
    case 'play': {
      // Play from hand or cast from the command zone.
      const from = state.hand.some((c) => c.uid === action.uid) ? 'hand' : 'command'
      const card = state[from].find((c) => c.uid === action.uid)
      return { ...state, [from]: state[from].filter((c) => c.uid !== action.uid), battlefield: [...state.battlefield, card] }
    }
    case 'tap':
      return { ...state, battlefield: state.battlefield.map((c) => (c.uid === action.uid ? { ...c, tapped: !c.tapped } : c)) }
    default: return state
  }
}
