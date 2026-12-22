import { useEffect, useRef, useState } from 'react'
import { db } from '../db/database'

interface Props {
  photoIds: string[]
  onChange: (photoIds: string[]) => void
}

interface PreviewPhoto {
  id: string
  url: string
}

export function PhotoCaptureField({ photoIds, onChange }: Props) {
  const [previews, setPreviews] = useState<PreviewPhoto[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let cancelled = false
    async function loadPreviews() {
      const loaded: PreviewPhoto[] = []
      for (const id of photoIds) {
        const photo = await db.photos.get(id)
        if (photo) loaded.push({ id, url: URL.createObjectURL(photo.blob) })
      }
      if (!cancelled) setPreviews(loaded)
    }
    loadPreviews()
    return () => {
      cancelled = true
      loaded_cleanup(previews)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [photoIds])

  function loaded_cleanup(list: PreviewPhoto[]) {
    for (const p of list) URL.revokeObjectURL(p.url)
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return
    const newIds: string[] = []
    for (const file of Array.from(files)) {
      const id = crypto.randomUUID()
      await db.photos.put({ id, blob: file, takenAt: new Date().toISOString() })
      newIds.push(id)
    }
    onChange([...photoIds, ...newIds])
    if (inputRef.current) inputRef.current.value = ''
  }

  async function removePhoto(id: string) {
    await db.photos.delete(id)
    onChange(photoIds.filter((p) => p !== id))
  }

  return (
    <div className="photo-field">
      <div className="photo-grid">
        {previews.map((p) => (
          <div key={p.id} className="photo-thumb">
            <img src={p.url} alt="Photo aire de livraison" />
            <button type="button" onClick={() => removePhoto(p.id)} aria-label="Supprimer la photo">
              ×
            </button>
          </div>
        ))}
        <label className="photo-add">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={(e) => handleFiles(e.target.files)}
          />
          <span>+ Photo</span>
        </label>
      </div>
    </div>
  )
}
