import { useSyncStore, clearSyncError } from '../../store/syncStore'
import './SyncBanner.css'

// Shows save/load errors from the server, with a dismiss button.
export default function SyncBanner() {
  const error = useSyncStore((s) => s.error)
  if (!error) return null
  return (
    <div className="sync-banner" role="alert">
      <span>{error}</span>
      <button type="button" onClick={clearSyncError} aria-label="Dismiss">×</button>
    </div>
  )
}
