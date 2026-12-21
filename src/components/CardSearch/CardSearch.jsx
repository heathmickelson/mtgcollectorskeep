import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Card from '../Card/Card'
import SortSelect from '../SortSelect/SortSelect'
import { searchCards } from '../../services/scryfall'
import { useCollectionStore } from '../../store/collectionStore'
import { isLegal, addBlockReason, deckIdentity, fitsIdentity } from '../../utils/formats'
import './CardSearch.css'

const SOURCES = [
  { value: 'collection', label: 'My collection' },
  { value: 'all', label: 'All legal cards' },
]

// Find cards to add. "My collection" filters locally; "All legal" asks Scryfall.
// Scryfall is only called when the form is submitted (submitted state is the query key).
export default function CardSearch({ deck, onAdd }) {
  const [source, setSource] = useState('collection')
  const [text, setText] = useState('')
  const [submitted, setSubmitted] = useState('')
  const entries = useCollectionStore((s) => s.entries)
  const identity = deckIdentity(deck) // null when there's no commander

  const remote = useQuery({
    queryKey: ['search', deck.format, submitted, identity?.join('')],
    queryFn: () => searchCards(submitted, deck.format, identity),
    enabled: source === 'all' && submitted.length > 0,
    staleTime: 10 * 60 * 1000,
  })

  // Collection mode: unique legal cards whose name matches the text.
  const local = Object.values(entries)
    .map((e) => e.card)
    .filter((c, i, arr) => c && isLegal(c, deck.format) && arr.findIndex((x) => x?.id === c.id) === i)
    .filter((c) => fitsIdentity(deck, c) && c.name.toLowerCase().includes(text.toLowerCase()))

  const results = source === 'all' ? remote.data ?? [] : local

  return (
    <section className="card-search">
      <form className="card-search__bar" onSubmit={(e) => { e.preventDefault(); setSubmitted(text.trim()) }}>
        <SortSelect label="From" value={source} options={SOURCES} onChange={setSource} />
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Card name…" />
        {source === 'all' && <button type="submit">Search</button>}
      </form>
      {source === 'all' && remote.isFetching && <p>Searching…</p>}
      {source === 'all' && remote.error && <p className="card-search__error">{remote.error.message}</p>}
      {source === 'all' && submitted && !remote.isFetching && !results.length && <p>No legal cards found.</p>}
      <div className="card-search__results">
        {results.slice(0, 60).map((card) => {
          const reason = addBlockReason(deck, card)
          return (
            <div key={card.id} className="card-search__item">
              <Card card={card} />
              <button type="button" disabled={!!reason} title={reason ?? ''} onClick={() => onAdd(card)}>{reason ? 'Can’t add' : '+ Add'}</button>
            </div>
          )
        })}
      </div>
    </section>
  )
}
