import { useState } from 'react'
import Card from './Card'
import CardInfo from './CardInfo'
import './CardDisplay.css'

const PAGE_SIZE = 120 // cards added per step; keeps the page small even for 10,000+ card folders

// Responsive grid of cards with info below each.
// Renders cards in pages: the first 120, then 120 more each time the bottom
// "sentinel" div scrolls into view. Thousands of cards in the page at once
// (each with an image + dropdown) is what made hovering choppy.
// The parent should pass a `key` that changes with folder/sort, so this resets to page 1.
export default function CardDisplay({ entries, folders, onFolderChange }) {
  const [shown, setShown] = useState(PAGE_SIZE)

  // Callback ref: React calls it with the sentinel element when it mounts and with null
  // when it unmounts. IntersectionObserver tells us when it's near the viewport
  // (rootMargin: start loading 600px before it's actually visible).
  const sentinelRef = (el) => {
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setShown((n) => n + PAGE_SIZE) },
      { rootMargin: '600px' },
    )
    observer.observe(el)
    return () => observer.disconnect() // React 19: a callback ref may return a cleanup function
  }

  if (!entries.length) return <p className="card-display__empty">No cards yet. Import a CSV from the home page.</p>
  const visible = entries.slice(0, shown)
  return (
    <>
      <div className="card-display">
        {visible.map((e) => (
          <div key={e.key} className="card-display__item">
            <Card card={e.card} foil={e.foil} />
            <CardInfo entry={e} folders={folders} onFolderChange={onFolderChange} />
          </div>
        ))}
      </div>
      {shown < entries.length && (
        // key={shown}: a new sentinel after each page, so the observer re-fires if it's still in view.
        <div key={shown} ref={sentinelRef} className="card-display__more">
          Showing {shown} of {entries.length}…
        </div>
      )}
    </>
  )
}
