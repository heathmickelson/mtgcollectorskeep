import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { parseManaBox } from '../../services/csv'
import { fetchCardsByIds } from '../../services/scryfall'
import { useCollectionStore } from '../../store/collectionStore'
import './CsvImport.css'

// File picker -> parse CSV -> look up cards on Scryfall -> save to collection.
// useMutation tracks loading/error state for this one-off async action.
export default function CsvImport() {
  const importRows = useCollectionStore((s) => s.importRows)
  // Progress of the Scryfall lookup: { done, total } while importing, null otherwise.
  const [progress, setProgress] = useState(null)

  const { mutate, isPending, error, data } = useMutation({
    mutationFn: async (file) => {
      const rows = parseManaBox(await file.text())
      // new Set(...) removes duplicate ids so each card is looked up only once.
      const ids = [...new Set(rows.map((r) => r.scryfallId))]
      // Pass a callback; fetchCardsByIds calls it after every batch to update the count.
      const cards = await fetchCardsByIds(ids, (done, total) => setProgress({ done, total }))
      await importRows(rows, cards) // saves to Supabase; throws if that fails
      return rows.length
    },
    // onSettled runs after success OR failure: clear the counter either way.
    onSettled: () => setProgress(null),
  })

  return (
    <div className="csv-import">
      <label className="csv-import__button">
        {isPending
          ? progress ? `Looking up cards… ${progress.done}/${progress.total}` : 'Reading file…'
          : 'Import ManaBox CSV'}
        <input
          type="file"
          accept=".csv"
          hidden
          disabled={isPending}
          onChange={(e) => {
            const file = e.target.files[0]
            if (file) mutate(file)
            e.target.value = '' // allow picking the same file again
          }}
        />
      </label>
      {error && <span className="csv-import__error">{error.message}</span>}
      {data != null && !isPending && <span className="csv-import__ok">Imported {data} rows.</span>}
    </div>
  )
}
