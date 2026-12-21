import Folder from '../Folder/Folder'
import NewFolderForm from '../NewFolderForm/NewFolderForm'
import { useCollectionStore } from '../../store/collectionStore'
import './FolderList.css'

export default function FolderList({ entries }) {
  const { folders, createFolder, renameFolder, deleteFolder } = useCollectionStore()
  const unfiled = entries.filter((e) => !e.folderId)

  return (
    <section className="folder-list">
      <div className="folder-list__head">
        <h2>Folders</h2>
        <NewFolderForm onCreate={createFolder} />
      </div>
      <div className="folder-list__grid">
        {folders.map((f) => (
          <Folder
            key={f.id}
            folder={f}
            entries={entries.filter((e) => e.folderId === f.id)}
            onRename={renameFolder}
            onDelete={deleteFolder}
          />
        ))}
        {unfiled.length > 0 && <Folder folder={{ id: 'unfiled', name: 'Unfiled' }} entries={unfiled} />}
      </div>
    </section>
  )
}
