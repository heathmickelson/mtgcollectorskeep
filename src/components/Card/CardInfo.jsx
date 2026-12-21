import { entryPrice, formatUsd } from '../../utils/price'
import './CardInfo.css'

// Small UI under a card: name, set, price × qty, optional folder dropdown.
export default function CardInfo({ entry, folders, onFolderChange }) {
  return (
    <div className="card-info">
      <div className="card-info__row">
        <span className="card-info__name" title={entry.name}>{entry.name}</span>
        <span className="card-info__price">{formatUsd(entryPrice(entry))}</span>
      </div>
      <div className="card-info__row card-info__sub">
        <span>{entry.setCode}{entry.foil && ' · Foil'}</span>
        <span>×{entry.quantity}</span>
      </div>
      {onFolderChange && (
        <select
          className="card-info__folder"
          value={entry.folderId ?? ''}
          onChange={(e) => onFolderChange(entry.key, e.target.value || null)}
        >
          <option value="">Unfiled</option>
          {folders.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
      )}
    </div>
  )
}
