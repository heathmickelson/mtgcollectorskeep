import { useState } from 'react'
import SortSelect from '../SortSelect/SortSelect'
import { FORMATS } from '../../utils/formats'
import './NewDeckModal.css'

const formatOptions = FORMATS.map((f) => ({ value: f.key, label: f.label }))

export default function NewDeckModal({ onCreate, onClose }) {
  const [name, setName] = useState('')
  const [format, setFormat] = useState('commander')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (name.trim()) onCreate(name.trim(), format)
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      {/* stopPropagation: clicks inside the box shouldn't close it */}
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3>New deck</h3>
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Deck name" />
        <SortSelect label="Format" value={format} options={formatOptions} onChange={setFormat} />
        <div className="modal__actions">
          <button type="button" onClick={onClose}>Cancel</button>
          <button type="submit" className="modal__primary">Create</button>
        </div>
      </form>
    </div>
  )
}
