import { useReducer } from 'react'
import { useParams, Link, Navigate } from 'react-router'
import { useDeckStore } from '../store/deckStore'
import { newGame, playtestReducer } from '../utils/playtest'
import Hand from '../components/Hand/Hand'
import Battlefield from '../components/Battlefield/Battlefield'
import './PlaytestPage.css'

// Solo goldfish playtest. Game state lives only in this page (not saved).
function Playtest({ deck }) {
  // Third argument = lazy initializer: shuffles + draws 7 once on mount.
  const [state, dispatch] = useReducer(playtestReducer, deck, newGame)

  return (
    <div className="playtest">
      <div className="playtest__bar">
        <Link to={`/decks/${deck.id}`}>← {deck.name}</Link>
        <span>Turn {state.turn} · Library {state.library.length}{state.mulligans > 0 && ` · Mulligans ${state.mulligans}`}</span>
        <div className="playtest__actions">
          <button type="button" onClick={() => dispatch({ type: 'draw' })} disabled={!state.library.length}>Draw</button>
          <button type="button" onClick={() => dispatch({ type: 'nextTurn' })}>Next turn</button>
          <button type="button" onClick={() => dispatch({ type: 'mulligan', deck })}>Mulligan</button>
          <button type="button" onClick={() => dispatch({ type: 'reset', deck })}>New game</button>
        </div>
      </div>
      {state.command.length > 0 && (
        <>
          <h3>Command zone</h3>
          <Hand cards={state.command} onPlay={(uid) => dispatch({ type: 'play', uid })} />
        </>
      )}
      <h3>Battlefield</h3>
      <Battlefield cards={state.battlefield} onTap={(uid) => dispatch({ type: 'tap', uid })} />
      <h3>Hand ({state.hand.length})</h3>
      <Hand cards={state.hand} onPlay={(uid) => dispatch({ type: 'play', uid })} />
    </div>
  )
}

export default function PlaytestPage() {
  const { id } = useParams()
  const deck = useDeckStore((s) => s.decks.find((d) => d.id === id))
  if (!deck) return <Navigate to="/decks" replace />
  if (!Object.keys(deck.cards).length) return <p>This deck has no cards yet. <Link to={`/decks/${id}`}>Add some</Link>.</p>
  return <Playtest deck={deck} />
}
