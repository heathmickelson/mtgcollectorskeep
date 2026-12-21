import { BRACKETS } from '../../utils/brackets'
import './BracketSelect.css'

// Small badge-style dropdown for a user-estimated Commander Bracket (1–5).
// value: number or null/undefined (not set).
export default function BracketSelect({ value, onChange }) {
  return (
    <select
      className={`bracket-select bracket-select--${value ?? 'none'}`}
      value={value ?? ''}
      onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)}
      aria-label="Commander bracket estimate"
      title="Your Commander Bracket estimate"
    >
      <option value="">Bracket ?</option>
      {BRACKETS.map((b) => <option key={b.value} value={b.value}>Bracket {b.value} · {b.label}</option>)}
    </select>
  )
}
