import './ColorIdentity.css'

const NAMES = { W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green' }

// Row of colored dots for a color identity, e.g. ['W','U']. Empty = colorless.
export default function ColorIdentity({ colors }) {
  if (!colors.length) return <span className="pip pip--C" title="Colorless">C</span>
  return (
    <span className="color-identity">
      {colors.map((c) => <span key={c} className={`pip pip--${c}`} title={NAMES[c]}>{c}</span>)}
    </span>
  )
}
