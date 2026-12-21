import { useState } from 'react'
import { useCollectionStore } from '../store/collectionStore'
import { sortCards, SORT_OPTIONS } from '../utils/sortCards'
import SortSelect from '../components/SortSelect/SortSelect'
import CardDisplay from '../components/Card/CardDisplay'
import ExportButton from '../components/ExportButton/ExportButton'
import { collectionToRows } from '../services/csv'
import './CollectionPage.css'

export default function CollectionPage() {
  const { entries, folders, assignToFolder } = useCollectionStore()
  const [sortBy, setSortBy] = useState('price')
  const [folder, setFolder] = useState('all')

  // Filter by folder, then sort. Cheap enough to do every render.
  const visible = sortCards(
    Object.values(entries).filter((e) =>
      folder === 'all' ? true : folder === 'unfiled' ? !e.folderId : e.folderId === folder),
    sortBy,
  )
  const folderOptions = [
    { value: 'all', label: 'All cards' },
    ...folders.map((f) => ({ value: f.id, label: f.name })),
    { value: 'unfiled', label: 'Unfiled' },
  ]

  return (
    <div className="collection-page">
      <div className="collection-page__bar">
        <h2>Collection</h2>
        <div className="collection-page__controls">
          <SortSelect label="Folder" value={folder} options={folderOptions} onChange={setFolder} />
          <SortSelect label="Sort" value={sortBy} options={SORT_OPTIONS} onChange={setSortBy} />
          <ExportButton filename="collection.csv" getRows={() => collectionToRows(visible, folders)} />
        </div>
      </div>
      <CardDisplay entries={visible} folders={folders} onFolderChange={assignToFolder} />
    </div>
  )
}
