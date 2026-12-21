import { entryPrice, formatUsd } from '../../utils/price'
import { canBeCommander, fitsIdentity } from '../../utils/formats'
import './DeckCardList.css'

// Text list of a deck's cards with +/- buttons, sorted by name.
// In commander formats: ★ sets the commander; cards outside its colors are flagged red.
export default function DeckCardList({ deck, hasCommander, onAdd, onRemove, onSetCommander }) {
  const rows = Object.values(deck.cards).sort((a, b) => a.card.name.localeCompare(b.card.name))
  if (!rows.length) return <p className="deck-cards__empty">No cards yet. Search to add some.</p>
  return (
    <ul className="deck-cards">
      {rows.map(({ card, quantity }) => {
        const isCommander = deck.commanderId === card.id
        const offColor = hasCommander && !isCommander && !fitsIdentity(deck, card)
        return (
          <li key={card.id} className={`deck-cards__row${offColor ? ' is-off-color' : ''}`}
            title={offColor ? "Outside your commander's color identity" : undefined}>
            {hasCommander && (
              <button type="button" className={`deck-cards__star${isCommander ? ' is-on' : ''}`}
                disabled={!canBeCommander(card, deck.format)}
                onClick={() => onSetCommander(isCommander ? null : card.id)}
                aria-label={isCommander ? 'Unset commander' : `Make ${card.name} commander`}>★</button>
            )}
            <span className="deck-cards__qty">{quantity}×</span>
            <span className="deck-cards__name">{card.name}</span>
            <span className="deck-cards__price">{formatUsd(entryPrice({ card, quantity }))}</span>
            <button type="button" onClick={() => onRemove(card.id)} aria-label={`Remove ${card.name}`}>−</button>
            <button type="button" onClick={() => onAdd(card)} aria-label={`Add ${card.name}`}>+</button>
          </li>
        )
      })}
    </ul>
  )
}
