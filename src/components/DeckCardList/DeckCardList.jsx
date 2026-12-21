import { entryPrice, formatUsd } from '../../utils/price'
import './DeckCardList.css'

// Text list of a deck's cards with +/- buttons, sorted by name.
export default function DeckCardList({ deck, onAdd, onRemove }) {
  const rows = Object.values(deck.cards).sort((a, b) => a.card.name.localeCompare(b.card.name))
  if (!rows.length) return <p className="deck-cards__empty">No cards yet. Search to add some.</p>
  return (
    <ul className="deck-cards">
      {rows.map(({ card, quantity }) => (
        <li key={card.id} className="deck-cards__row">
          <span className="deck-cards__qty">{quantity}×</span>
          <span className="deck-cards__name">{card.name}</span>
          <span className="deck-cards__price">{formatUsd(entryPrice({ card, quantity }))}</span>
          <button type="button" onClick={() => onRemove(card.id)} aria-label={`Remove ${card.name}`}>−</button>
          <button type="button" onClick={() => onAdd(card)} aria-label={`Add ${card.name}`}>+</button>
        </li>
      ))}
    </ul>
  )
}
