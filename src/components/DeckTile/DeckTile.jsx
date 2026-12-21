import { Link } from 'react-router'
import { getFormat, deckCount } from '../../utils/formats'
import './DeckTile.css'

// Deck button: name, format, count, and a fan of up to 3 card thumbnails.
export default function DeckTile({ deck }) {
  const thumbs = Object.values(deck.cards).slice(0, 3)
  return (
    <Link to={`/decks/${deck.id}`} className="deck-tile">
      <div className="deck-tile__fan">
        {thumbs.length === 0 && <div className="deck-tile__empty">Empty</div>}
        {thumbs.map(({ card }, i) => (
          <img key={card.id} src={card.image} alt="" className="deck-tile__thumb" style={{ '--i': i - (thumbs.length - 1) / 2 }} />
        ))}
      </div>
      <strong className="deck-tile__name">{deck.name}</strong>
      <span className="deck-tile__meta">{getFormat(deck.format).label} · {deckCount(deck)}/{getFormat(deck.format).size}</span>
    </Link>
  )
}
