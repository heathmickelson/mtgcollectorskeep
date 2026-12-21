import { Link } from 'react-router'
import { getFormat, deckCount } from '../../utils/formats'
import BracketSelect from '../BracketSelect/BracketSelect'
import './DeckTile.css'

// Deck tile: fan of up to 3 thumbnails, name, format, count.
// Commander decks also get a bracket picker (kept outside the Link so clicking it doesn't navigate).
export default function DeckTile({ deck, onBracketChange }) {
  const thumbs = Object.values(deck.cards).slice(0, 3)
  const format = getFormat(deck.format)
  return (
    <div className="deck-tile">
      <Link to={`/decks/${deck.id}`} className="deck-tile__link">
        <div className="deck-tile__fan">
          {thumbs.length === 0 && <div className="deck-tile__empty">Empty</div>}
          {thumbs.map(({ card }, i) => (
            <img key={card.id} src={card.image} alt="" className="deck-tile__thumb" style={{ '--i': i - (thumbs.length - 1) / 2 }} />
          ))}
        </div>
        <strong className="deck-tile__name">{deck.name}</strong>
        <span className="deck-tile__meta">{format.label} · {deckCount(deck)}/{format.size}</span>
      </Link>
      {deck.format === 'commander' && onBracketChange && (
        <BracketSelect value={deck.bracket} onChange={(b) => onBracketChange(deck.id, b)} />
      )}
    </div>
  )
}
