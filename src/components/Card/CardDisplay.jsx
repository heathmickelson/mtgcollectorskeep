import Card from './Card'
import CardInfo from './CardInfo'
import './CardDisplay.css'

// Responsive grid of cards with info below each.
export default function CardDisplay({ entries, folders, onFolderChange }) {
  if (!entries.length) return <p className="card-display__empty">No cards yet. Import a CSV from the home page.</p>
  return (
    <div className="card-display">
      {entries.map((e) => (
        <div key={e.key} className="card-display__item">
          <Card card={e.card} foil={e.foil} />
          <CardInfo entry={e} folders={folders} onFolderChange={onFolderChange} />
        </div>
      ))}
    </div>
  )
}
