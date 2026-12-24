import { db } from './supabase'

// All database calls live here, so stores and components never talk to Supabase directly.
// The database uses snake_case columns; the app uses camelCase. The to*/from* functions
// below translate between the two shapes.
//
// We never send user_id: the schema defaults it to auth.uid() (the logged-in user),
// and RLS rejects anything else, so the browser can't write rows for someone else.

// ---- Row mapping ----

export const entryFromRow = (r) => ({
  id: r.id,
  key: `${r.scryfall_id}${r.foil ? ':foil' : ''}`, // same local key the app used before
  scryfallId: r.scryfall_id,
  foil: r.foil,
  quantity: r.quantity,
  name: r.name,
  setCode: r.set_code,
  setName: r.set_name,
  collectorNumber: r.collector_number,
  rarity: r.rarity,
  condition: r.condition,
  language: r.language,
  purchasePrice: Number(r.purchase_price) || 0,
  folderId: r.folder_id,
  card: r.card,
  dateAdded: r.date_added,
})

export const entryToRow = (e) => ({
  id: e.id,
  scryfall_id: e.scryfallId,
  foil: e.foil,
  quantity: e.quantity,
  name: e.name,
  set_code: e.setCode,
  set_name: e.setName,
  collector_number: e.collectorNumber,
  rarity: e.rarity,
  condition: e.condition,
  language: e.language,
  purchase_price: e.purchasePrice ?? 0,
  folder_id: e.folderId,
  card: e.card,
  date_added: e.dateAdded,
})

// Decks come back as two lists (decks + deck_cards); rebuild the app's nested shape:
// { id, name, format, commanderId, bracket, createdAt, cards: { [scryfallId]: { card, quantity } } }
export function decksFromRows(deckRows, cardRows) {
  const decks = deckRows.map((d) => ({
    id: d.id,
    name: d.name,
    format: d.format,
    commanderId: d.commander_id,
    bracket: d.bracket,
    createdAt: d.created_at,
    cards: {},
  }))
  const byId = Object.fromEntries(decks.map((d) => [d.id, d]))
  for (const c of cardRows) {
    byId[c.deck_id]?.cards && (byId[c.deck_id].cards[c.scryfall_id] = { card: c.card, quantity: c.quantity })
  }
  return decks
}

// ---- Helpers ----

// Supabase returns { data, error } instead of throwing. This turns errors into throws
// so callers can use plain try/catch.
async function run(query) {
  const { data, error } = await query
  if (error) throw new Error(error.message)
  return data
}

// Supabase returns at most 1000 rows per request, so page through big tables.
async function selectAll(table, order) {
  const PAGE = 1000
  const rows = []
  for (let from = 0; ; from += PAGE) {
    const page = await run(db().from(table).select('*').order(order).range(from, from + PAGE - 1))
    rows.push(...page)
    if (page.length < PAGE) return rows
  }
}

// Split big writes so one request doesn't get too large (each row carries card JSON).
const chunks = (arr, size) => Array.from({ length: Math.ceil(arr.length / size) }, (_, i) => arr.slice(i * size, (i + 1) * size))

// ---- Load ----

// Everything for the logged-in user. RLS means we don't need a "where user_id = ..." filter.
export async function fetchAll() {
  const [folders, entries, decks, deckCards] = await Promise.all([
    selectAll('folders', 'created_at'),
    selectAll('collection_entries', 'date_added'),
    selectAll('decks', 'created_at'),
    selectAll('deck_cards', 'scryfall_id'),
  ])
  return {
    folders: folders.map((f) => ({ id: f.id, name: f.name })),
    entries: Object.fromEntries(entries.map(entryFromRow).map((e) => [e.key, e])),
    decks: decksFromRows(decks, deckCards),
  }
}

// ---- Collection ----

export const insertFolders = (folders) =>
  folders.length ? run(db().from('folders').insert(folders.map((f) => ({ id: f.id, name: f.name })))) : null
export const renameFolder = (id, name) => run(db().from('folders').update({ name }).eq('id', id))
export const deleteFolder = (id) => run(db().from('folders').delete().eq('id', id))

// Insert-or-update by (user_id, scryfall_id, foil), so re-imports update quantities.
export async function upsertEntries(entries) {
  for (const part of chunks(entries, 500)) {
    await run(db().from('collection_entries').upsert(part.map((e) => entryToRow(e)), { onConflict: 'user_id,scryfall_id,foil' }))
  }
}
export const setEntryFolder = (id, folderId) =>
  run(db().from('collection_entries').update({ folder_id: folderId }).eq('id', id))

// ---- Decks ----

export const insertDeck = (d) =>
  run(db().from('decks').insert({ id: d.id, name: d.name, format: d.format, created_at: d.createdAt }))
export const deleteDeck = (id) => run(db().from('decks').delete().eq('id', id))
// patch uses app names; translate the two that can change.
export const updateDeck = (id, patch) =>
  run(db().from('decks').update({
    ...('commanderId' in patch && { commander_id: patch.commanderId }),
    ...('bracket' in patch && { bracket: patch.bracket }),
  }).eq('id', id))

// quantity 0 means "remove this card from the deck".
export const saveDeckCard = (deckId, card, quantity) =>
  quantity > 0
    ? run(db().from('deck_cards').upsert({ deck_id: deckId, scryfall_id: card.id, card, quantity }))
    : run(db().from('deck_cards').delete().eq('deck_id', deckId).eq('scryfall_id', card.id))
