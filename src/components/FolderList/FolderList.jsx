import Folder from '../Folder/Folder'
import NewFolderForm from '../NewFolderForm/NewFolderForm'
import { useCollectionStore } from '../../store/collectionStore'
import './FolderList.css'

// Folder tiles + "+ Folder" form. Pass onSelect to make tiles clickable;
// showAll adds an "All cards" tile (id 'all'). Unfiled cards get an 'unfiled' tile.
export default function FolderList({ entries, selectedId, onSelect, showAll = false }) {
  const { folders, createFolder, renameFolder, deleteFolder } = useCollectionStore()
  const unfiled = entries.filter((e) => !e.folderId)
  const tile = (folder, list, editable) => (
    <Folder
      key={folder.id}
      folder={folder}
      entries={list}
      selected={selectedId === folder.id}
      onSelect={onSelect}
      onRename={editable ? renameFolder : undefined}
      onDelete={editable ? deleteFolder : undefined}
    />
  )

  return (
    <section className="folder-list">
      <div className="folder-list__head">
        <h2>Folders</h2>
        <NewFolderForm onCreate={createFolder} />
      </div>
      <div className="folder-list__grid">
        {showAll && tile({ id: 'all', name: 'All cards' }, entries, false)}
        {folders.map((f) => tile(f, entries.filter((e) => e.folderId === f.id), true))}
        {unfiled.length > 0 && tile({ id: 'unfiled', name: 'Unfiled' }, unfiled, false)}
      </div>
    </section>
  )
}
