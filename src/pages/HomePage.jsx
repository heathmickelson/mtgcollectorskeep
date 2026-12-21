import { useAuthStore } from '../store/authStore'
import { useCollectionStore } from '../store/collectionStore'
import CollectionValue from '../components/CollectionValue/CollectionValue'
import CsvImport from '../components/CsvImport/CsvImport'
import FolderList from '../components/FolderList/FolderList'
import './HomePage.css'

export default function HomePage() {
  const user = useAuthStore((s) => s.user)
  const entries = Object.values(useCollectionStore((s) => s.entries))

  return (
    <div className="home">
      <div className="home__top">
        <div>
          <h2>Hello, {user.username}!</h2>
          <CollectionValue entries={entries} />
        </div>
        <CsvImport />
      </div>
      <FolderList entries={entries} />
    </div>
  )
}
