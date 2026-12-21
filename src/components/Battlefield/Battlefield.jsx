import Card from '../Card/Card'
import './Battlefield.css'

// Permanents in play. Click to tap/untap (tapped cards rotate 90°).
export default function Battlefield({ cards, onTap }) {
  if (!cards.length) return <div className="battlefield battlefield--empty">Click a card in your hand to play it.</div>
  return (
    <div className="battlefield">
      {cards.map((c) => (
        <button key={c.uid} type="button" className={`battlefield__card${c.tapped ? ' is-tapped' : ''}`} onClick={() => onTap(c.uid)}>
          <Card card={c.card} />
        </button>
      ))}
    </div>
  )
}
