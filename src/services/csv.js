import Papa from 'papaparse'

// ManaBox export column order (used only if a file has no header row).
const MANABOX_COLUMNS = [
  'Binder Name', 'Binder Type', 'Name', 'Set code', 'Set name', 'Collector number',
  'Foil', 'Rarity', 'Quantity', 'ManaBox ID', 'Scryfall ID', 'Purchase price',
  'Misprint', 'Altered', 'Condition', 'Language', 'Purchase price currency', 'Added',
]

// Turn ManaBox CSV text into plain row objects. Works with or without a header row.
export function parseManaBox(text) {
  const { data } = Papa.parse(text.trim(), { skipEmptyLines: true })
  const hasHeader = data[0]?.includes('Scryfall ID')
  const headers = hasHeader ? data[0] : MANABOX_COLUMNS
  const rows = hasHeader ? data.slice(1) : data

  return rows
    .map((cells) => Object.fromEntries(headers.map((h, i) => [h, cells[i]?.trim() ?? ''])))
    .filter((r) => r['Scryfall ID'])
    .map((r) => ({
      scryfallId: r['Scryfall ID'],
      name: r['Name'],
      setCode: r['Set code'],
      setName: r['Set name'],
      collectorNumber: r['Collector number'],
      foil: r['Foil'] === 'foil' || r['Foil'] === 'etched',
      rarity: r['Rarity'],
      quantity: Number(r['Quantity']) || 1,
      purchasePrice: Number(r['Purchase price']) || 0,
      binder: r['Binder Name'],
      condition: r['Condition'],
      language: r['Language'],
    }))
}
