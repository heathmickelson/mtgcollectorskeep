import DeckTile from '../DeckTile/DeckTile'
import './DeckList.css'

export default function DeckList({ decks, children }) {
  return (
    <div className="deck-list">
      {children}
      {decks.map((d) => <DeckTile key={d.id} deck={d} />)}
    </div>
  )
}
