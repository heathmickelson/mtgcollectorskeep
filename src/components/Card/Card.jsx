import { useTilt } from '../../hooks/useTilt'
import './Card.css'

// Card image that tilts toward the mouse. Pure display: pass a slim Scryfall card.
export default function Card({ card, foil = false }) {
  const tilt = useTilt()
  return (
    <div className={`card${foil ? ' card--foil' : ''}`} {...tilt}>
      {card?.image
        ? <img src={card.image} alt={card.name} loading="lazy" className="card__img" />
        : <div className="card__missing">{card?.name ?? 'Unknown card'}</div>}
    </div>
  )
}
