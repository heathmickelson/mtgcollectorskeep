import { collectionValue, formatUsd } from '../../utils/price'
import './Folder.css'

// One folder tile: name, card count, value, rename/delete actions.
export default function Folder({ folder, entries, onRename, onDelete }) {
  const count = entries.reduce((n, e) => n + e.quantity, 0)
  const rename = () => {
    const name = prompt('Rename folder', folder.name)?.trim()
    if (name) onRename(folder.id, name)
  }
  return (
    <div className="folder">
      <h3 className="folder__name">{folder.name}</h3>
      <p className="folder__meta">{count} cards · {formatUsd(collectionValue(entries))}</p>
      {onRename && (
        <div className="folder__actions">
          <button type="button" onClick={rename}>Rename</button>
          <button type="button" onClick={() => onDelete(folder.id)}>Delete</button>
        </div>
      )}
    </div>
  )
}
