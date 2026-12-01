import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, Trash2 } from 'lucide-react'
import { mediaUrl } from '../api/client'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

interface RecipeImagePickerProps {
  existingImageUrl: string | null
  file: File | null
  removeExisting: boolean
  onSelectFile: (file: File | null) => void
  onRemoveImage: () => void
}

export function RecipeImagePicker({
  existingImageUrl,
  file,
  removeExisting,
  onSelectFile,
  onRemoveImage,
}: RecipeImagePickerProps) {
  const [fileError, setFileError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const objectUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file])

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [objectUrl])

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    setFileError(null)
    const picked = e.target.files?.[0]
    if (!picked) return

    if (!ALLOWED_TYPES.has(picked.type)) {
      setFileError('Unsupported file type. Please choose a JPEG, PNG, or WebP image.')
      e.target.value = ''
      return
    }
    if (picked.size > MAX_BYTES) {
      setFileError('Image exceeds the 5 MB limit.')
      e.target.value = ''
      return
    }
    onSelectFile(picked)
  }

  function handleRemove() {
    setFileError(null)
    if (inputRef.current) inputRef.current.value = ''
    onRemoveImage()
  }

  const previewSrc = objectUrl ?? (removeExisting ? null : mediaUrl(existingImageUrl))

  return (
    <section className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="card-title text-lg">Main Photo</h2>
            <p className="text-xs text-base-content/60">Optional · JPEG, PNG, or WebP up to 5 MB</p>
          </div>
          {previewSrc && (
            <button
              type="button"
              onClick={handleRemove}
              className="btn btn-ghost btn-xs text-error"
            >
              <Trash2 className="size-3.5" />
              Remove photo
            </button>
          )}
        </div>

        {fileError && (
          <div role="alert" className="alert alert-error alert-soft text-sm">
            <span>{fileError}</span>
          </div>
        )}

        {previewSrc ? (
          <div className="aspect-video max-h-72 rounded-box overflow-hidden bg-base-200 border border-base-300">
            <img src={previewSrc} alt="Recipe preview" className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="h-36 rounded-box border border-dashed border-base-300 bg-base-200/50 flex flex-col items-center justify-center gap-1 text-base-content/50">
            <ImagePlus className="size-8" aria-hidden="true" />
            <span className="text-xs">No photo selected</span>
          </div>
        )}

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Upload recipe photo"
          onChange={handleFileChange}
          className="file-input file-input-sm w-full"
        />
      </div>
    </section>
  )
}
