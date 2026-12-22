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

// Small helper: an awaitable pause. `await sleep(500)` waits half a second.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const BATCH_SIZE = 75 // Scryfall's /cards/collection accepts at most 75 ids per request.
const BATCH_DELAY_MS = 500 // Pause between batches to stay under Scryfall's rate limit.
const MAX_RETRIES = 4 // How many times to retry one batch before giving up.

// ---- Retry logic ----
// fetch() can fail in two different ways, and we retry both:
//  1. It THROWS (TypeError "Failed to fetch"). This is a network-level failure: no internet,
//     a blocked request, or a 429 "too many requests" reply that the browser hides from us
//     because it lacks CORS headers. We can't see the reason, so we just wait and retry.
//  2. It RETURNS a response with a bad status. 429 (rate limited) and 5xx (server hiccup)
//     are temporary, so retry. Other codes (400, 404…) mean the request itself is wrong,
//     so retrying won't help and we throw right away.
// Waits grow each attempt (1s, 2s, 4s, 8s): "exponential backoff". This gives the
// server more breathing room each time instead of hammering it.
async function postWithRetry(url, body) {
  for (let attempt = 0; ; attempt++) {
    let res
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
      })
    } catch (err) {
      // Case 1: network-level failure. Out of retries? Re-throw with a clearer message.
      // { cause: err } keeps the original error attached, which helps when debugging in the console.
      if (attempt >= MAX_RETRIES) throw new Error(`Couldn't reach Scryfall (${err.message}). Try again in a minute.`, { cause: err })
      await sleep(1000 * 2 ** attempt)
      continue // jump back to the top of the loop and try again
    }

    if (res.ok) return res.json()

    // Case 2: the server answered with an error status.
    const retryable = res.status === 429 || res.status >= 500
    if (!retryable || attempt >= MAX_RETRIES) {
      const details = (await res.json().catch(() => ({}))).details ?? ''
      throw new Error(`Scryfall error ${res.status}: ${details}`)
    }
    // If Scryfall says how long to wait (Retry-After header, in seconds), respect it.
    const retryAfter = Number(res.headers.get('Retry-After'))
    await sleep(retryAfter ? retryAfter * 1000 : 1000 * 2 ** attempt)
  }
}

// Look up many cards by Scryfall id, in batches of 75.
// onProgress (optional) is called after each batch with (cardsDone, cardsTotal),
// so the UI can show "Looking up cards… 300/2400".
export async function fetchCardsByIds(ids, onProgress) {
  const result = {}
  onProgress?.(0, ids.length) // `?.()` calls it only if one was passed in
  for (let i = 0; i < ids.length; i += BATCH_SIZE) {
    const identifiers = ids.slice(i, i + BATCH_SIZE).map((id) => ({ id }))
    const { data } = await postWithRetry(`${API}/cards/collection`, { identifiers })
    data.forEach((c) => { result[c.id] = slimCard(c) })
    // Math.min: the last batch may be smaller than 75, so don't overshoot the total.
    onProgress?.(Math.min(i + BATCH_SIZE, ids.length), ids.length)
    if (i + BATCH_SIZE < ids.length) await sleep(BATCH_DELAY_MS)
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
