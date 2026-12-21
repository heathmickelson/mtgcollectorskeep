import { collectionValue, formatUsd } from '../../utils/price'
import './Folder.css'

// One folder tile: name, card count, value. Optional rename/delete and click-to-select.
export default function Folder({ folder, entries, selected, onSelect, onRename, onDelete }) {
  const count = entries.reduce((n, e) => n + e.quantity, 0)
  // stopPropagation: action buttons shouldn't also select the folder.
  const rename = (e) => {
    e.stopPropagation()
    const name = prompt('Rename folder', folder.name)?.trim()
    if (name) onRename(folder.id, name)
  }
  const remove = (e) => {
    e.stopPropagation()
    if (confirm(`Delete folder "${folder.name}"? Its cards become Unfiled.`)) onDelete(folder.id)
  }
  return (
    <div
      className={`folder${onSelect ? ' folder--clickable' : ''}${selected ? ' is-selected' : ''}`}
      onClick={onSelect ? () => onSelect(folder.id) : undefined}
    >
      <h3 className="folder__name">{folder.name}</h3>
      <p className="folder__meta">{count} cards · {formatUsd(collectionValue(entries))}</p>
      {onRename && (
        <div className="folder__actions">
          <button type="button" onClick={rename}>Rename</button>
          <button type="button" onClick={remove}>Delete</button>
        </div>
      )}
    </div>
  )
}
