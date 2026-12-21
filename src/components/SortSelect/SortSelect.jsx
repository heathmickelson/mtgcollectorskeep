import './SortSelect.css'

// Generic labeled dropdown. options: [{ value, label }]. Reused for sort + folder filter.
export default function SortSelect({ label, value, options, onChange }) {
  return (
    <label className="sort-select">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  )
}
