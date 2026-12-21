import { downloadCsv } from '../../services/csv'
import './ExportButton.css'

// getRows is called on click so the export always uses the latest data.
export default function ExportButton({ filename, getRows, label = 'Export CSV' }) {
  return (
    <button type="button" className="export-button" onClick={() => downloadCsv(filename, getRows())}>
      {label}
    </button>
  )
}
