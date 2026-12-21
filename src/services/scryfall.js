const API = 'https://api.scryfall.com'

// Keep only the fields the app uses, so localStorage stays small.
export function slimCard(c) {
  const face = c.card_faces?.[0]
  return {
    id: c.id,
    name: c.name,
    set: c.set,
    setName: c.set_name,
    releasedAt: c.released_at,
    typeLine: c.type_line ?? face?.type_line ?? '',
    colorIdentity: c.color_identity ?? [],
    image: c.image_uris?.normal ?? face?.image_uris?.normal ?? null,
    priceUsd: Number(c.prices?.usd) || 0,
    priceFoil: Number(c.prices?.usd_foil) || 0,
    legalities: c.legalities ?? {},
  }
}

// Scryfall's /cards/collection accepts at most 75 ids per request.
export async function fetchCardsByIds(ids) {
  const result = {}
  for (let i = 0; i < ids.length; i += 75) {
    const identifiers = ids.slice(i, i + 75).map((id) => ({ id }))
    const res = await fetch(`${API}/cards/collection`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ identifiers }),
    })
    if (!res.ok) throw new Error(`Scryfall error ${res.status}: ${(await res.json().catch(() => ({}))).details ?? ''}`)
    const { data } = await res.json()
    data.forEach((c) => { result[c.id] = slimCard(c) })
    // Scryfall asks for ~10 requests/sec max; pause between batches.
    if (i + 75 < ids.length) await new Promise((r) => setTimeout(r, 100))
  }
  return result
}

// Search cards legal in a format. Scryfall answers 404 when nothing matches.
// identity (optional): commander colors, e.g. ['G','U']. Adds Scryfall's id<= filter.
export async function searchCards(query, format, identity) {
  const idFilter = identity ? ` id<=${identity.join('') || 'c'}` : ''
  const q = encodeURIComponent(`${query} f:${format}${idFilter}`)
  const res = await fetch(`${API}/cards/search?q=${q}&order=name`, { headers: { Accept: 'application/json' } })
  if (res.status === 404) return []
  if (!res.ok) throw new Error(`Scryfall error ${res.status}`)
  const { data } = await res.json()
  return data.map(slimCard)
}
