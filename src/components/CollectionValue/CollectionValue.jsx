import { collectionValue, formatUsd } from '../../utils/price'
import './CollectionValue.css'

export default function CollectionValue({ entries }) {
  const count = entries.reduce((n, e) => n + e.quantity, 0)
  return (
    <div className="collection-value">
      <span className="collection-value__amount">{formatUsd(collectionValue(entries))}</span>
      <span className="collection-value__label">{count} cards</span>
    </div>
  )
}
