import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useDeckStore } from '../store/deckStore'
import DeckList from '../components/DeckList/DeckList'
import NewDeckModal from '../components/NewDeckModal/NewDeckModal'
import './DecksPage.css'

export default function DecksPage() {
  const { decks, createDeck, setBracket } = useDeckStore()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const handleCreate = (name, format) => navigate(`/decks/${createDeck(name, format)}`)

  return (
    <div className="decks-page">
      <h2>Decks</h2>
      <DeckList decks={decks} onBracketChange={setBracket}>
        <button type="button" className="decks-page__add" onClick={() => setOpen(true)}>+<span>Add deck</span></button>
      </DeckList>
      {open && <NewDeckModal onCreate={handleCreate} onClose={() => setOpen(false)} />}
    </div>
  )
}
