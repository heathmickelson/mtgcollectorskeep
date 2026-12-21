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

// ---- Export ----

// Collection entries -> ManaBox-style rows (folder name goes in "Binder Name").
export const collectionToRows = (entries, folders) =>
  entries.map((e) => ({
    'Binder Name': folders.find((f) => f.id === e.folderId)?.name ?? '',
    'Binder Type': 'binder',
    Name: e.name,
    'Set code': e.setCode,
    'Set name': e.setName,
    'Collector number': e.collectorNumber,
    Foil: e.foil ? 'foil' : 'normal',
    Rarity: e.rarity,
    Quantity: e.quantity,
    'Scryfall ID': e.scryfallId,
    'Purchase price': e.purchasePrice,
    Condition: e.condition,
    Language: e.language,
  }))

export const deckToRows = (deck) =>
  Object.values(deck.cards).map(({ card, quantity }) => ({
    Name: card.name,
    'Set code': card.set?.toUpperCase(),
    'Set name': card.setName,
    Quantity: quantity,
    'Scryfall ID': card.id,
  }))

// Trigger a browser download of rows as a .csv file.
export function downloadCsv(filename, rows) {
  const blob = new Blob([Papa.unparse(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
