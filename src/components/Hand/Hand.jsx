import Card from '../Card/Card'
import './Hand.css'

// Cards in hand. Clicking one plays it to the battlefield.
export default function Hand({ cards, onPlay }) {
  return (
    <div className="hand">
      {cards.map((c) => (
        <button key={c.uid} type="button" className="hand__card" onClick={() => onPlay(c.uid)} title="Play">
          <Card card={c.card} />
        </button>
      ))}
    </div>
  )
}
