import { useParams, useNavigate, Navigate, Link } from 'react-router'
import { useDeckStore } from '../store/deckStore'
import { getFormat, deckCount, getCommander } from '../utils/formats'
import DeckCardList from '../components/DeckCardList/DeckCardList'
import CardSearch from '../components/CardSearch/CardSearch'
import ColorIdentity from '../components/ColorIdentity/ColorIdentity'
import ExportButton from '../components/ExportButton/ExportButton'
import { deckToRows } from '../services/csv'
import './DeckDetailPage.css'

export default function DeckDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { decks, addCard, removeCard, deleteDeck, setCommander } = useDeckStore()
  const deck = decks.find((d) => d.id === id)
  if (!deck) return <Navigate to="/decks" replace />

  const format = getFormat(deck.format)
  const commander = getCommander(deck)
  const handleDelete = () => {
    if (confirm(`Delete "${deck.name}"?`)) {
      deleteDeck(deck.id)
      navigate('/decks')
    }
  }

  return (
    <div className="deck-detail">
      <div className="deck-detail__head">
        <div>
          <h2>{deck.name}</h2>
          <span className="deck-detail__meta">{format.label} · {deckCount(deck)}/{format.size} cards</span>
          {format.hasCommander && (
            <p className="deck-detail__commander">
              {commander
                ? <>Commander: <strong>{commander.name}</strong> <ColorIdentity colors={commander.colorIdentity ?? []} /></>
                : 'No commander yet. Add a legendary creature, then click ★ next to it.'}
            </p>
          )}
        </div>
        <div className="deck-detail__actions">
          <Link to={`/decks/${deck.id}/play`} className="deck-detail__play">▶ Play</Link>
          <ExportButton filename={`${deck.name}.csv`} getRows={() => deckToRows(deck)} />
          <button type="button" onClick={handleDelete}>Delete deck</button>
        </div>
      </div>
      <div className="deck-detail__body">
        <DeckCardList
          deck={deck}
          hasCommander={format.hasCommander}
          onAdd={(c) => addCard(deck.id, c)}
          onRemove={(cid) => removeCard(deck.id, cid)}
          onSetCommander={(cid) => setCommander(deck.id, cid)}
        />
        <CardSearch deck={deck} onAdd={(c) => addCard(deck.id, c)} />
      </div>
    </div>
  )
}
