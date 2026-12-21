import DeckTile from '../DeckTile/DeckTile'
import './DeckList.css'

export default function DeckList({ decks, onBracketChange, children }) {
  return (
    <div className="deck-list">
      {children}
      {decks.map((d) => <DeckTile key={d.id} deck={d} onBracketChange={onBracketChange} />)}
    </div>
  )
}
