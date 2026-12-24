import { useSearchParams } from 'react-router'
import { useCollectionStore } from '../store/collectionStore'
import { sortCards, SORT_OPTIONS } from '../utils/sortCards'
import SortSelect from '../components/SortSelect/SortSelect'
import FolderList from '../components/FolderList/FolderList'
import CardDisplay from '../components/Card/CardDisplay'
import ExportButton from '../components/ExportButton/ExportButton'
import { collectionToRows } from '../services/csv'
import './CollectionPage.css'

export default function CollectionPage() {
  const { entries, folders, assignToFolder } = useCollectionStore()
  // Folder + sort live in the URL (?folder=…&sort=…) so links from Home can pre-select a folder.
  const [params, setParams] = useSearchParams()
  const folder = params.get('folder') ?? 'all'
  const sortBy = params.get('sort') ?? 'price'
  const update = (key, value) => setParams((p) => { p.set(key, value); return p }, { replace: true })

  const all = Object.values(entries)
  const visible = sortCards(
    all.filter((e) => (folder === 'all' ? true : folder === 'unfiled' ? !e.folderId : e.folderId === folder)),
    sortBy,
  )
  const folderName = folder === 'all' ? 'All cards' : folder === 'unfiled' ? 'Unfiled' : folders.find((f) => f.id === folder)?.name

  return (
    <div className="collection-page">
      <FolderList entries={all} selectedId={folder} onSelect={(id) => update('folder', id)} showAll />
      <div className="collection-page__bar">
        <h2>{folderName ?? 'Collection'}</h2>
        <div className="collection-page__controls">
          <SortSelect label="Sort" value={sortBy} options={SORT_OPTIONS} onChange={(v) => update('sort', v)} />
          <ExportButton filename={`${folderName ?? 'collection'}.csv`} getRows={() => collectionToRows(visible, folders)} />
        </div>
      </div>
      {/* key resets paging to the first 120 cards when the folder or sort changes */}
      <CardDisplay key={`${folder}-${sortBy}`} entries={visible} folders={folders} onFolderChange={assignToFolder} />
    </div>
  )
}
