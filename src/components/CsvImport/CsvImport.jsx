import { useMutation } from '@tanstack/react-query'
import { parseManaBox } from '../../services/csv'
import { fetchCardsByIds } from '../../services/scryfall'
import { useCollectionStore } from '../../store/collectionStore'
import './CsvImport.css'

// File picker -> parse CSV -> look up cards on Scryfall -> save to collection.
// useMutation tracks loading/error state for this one-off async action.
export default function CsvImport() {
  const importRows = useCollectionStore((s) => s.importRows)

  const { mutate, isPending, error, data } = useMutation({
    mutationFn: async (file) => {
      const rows = parseManaBox(await file.text())
      const cards = await fetchCardsByIds([...new Set(rows.map((r) => r.scryfallId))])
      importRows(rows, cards)
      return rows.length
    },
  })

  return (
    <div className="csv-import">
      <label className="csv-import__button">
        {isPending ? 'Importing…' : 'Import ManaBox CSV'}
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
