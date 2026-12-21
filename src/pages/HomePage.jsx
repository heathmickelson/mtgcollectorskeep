import { useNavigate } from 'react-router'
import { useAuthStore } from '../store/authStore'
import { useCollectionStore } from '../store/collectionStore'
import CollectionValue from '../components/CollectionValue/CollectionValue'
import CsvImport from '../components/CsvImport/CsvImport'
import FolderList from '../components/FolderList/FolderList'
import './HomePage.css'

export default function HomePage() {
  const user = useAuthStore((s) => s.user)
  const entries = Object.values(useCollectionStore((s) => s.entries))
  const navigate = useNavigate()

  return (
    <div className="home">
      <div className="home__top">
        <div>
          <h2>Hello, {user.username}!</h2>
          <CollectionValue entries={entries} />
        </div>
        <CsvImport />
      </div>
      <FolderList entries={entries} onSelect={(id) => navigate(`/collection?folder=${id}`)} />
    </div>
  )
}
