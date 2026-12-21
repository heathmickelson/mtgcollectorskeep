// Current market price for one collection entry (foil-aware), falling back to purchase price.
export function entryPrice(entry) {
  const c = entry.card
  const market = entry.foil ? c?.priceFoil || c?.priceUsd : c?.priceUsd
  return market || entry.purchasePrice || 0
}

export function collectionValue(entries) {
  return entries.reduce((sum, e) => sum + entryPrice(e) * e.quantity, 0)
}

export const formatUsd = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' })
