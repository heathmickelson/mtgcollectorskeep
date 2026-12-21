import { useState } from 'react'
import './NewFolderForm.css'

export default function NewFolderForm({ onCreate }) {
  const [name, setName] = useState('')
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return
    onCreate(name.trim())
    setName('')
  }
  return (
    <form className="new-folder" onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="New folder name" />
      <button type="submit">+ Folder</button>
    </form>
  )
}
