import { useRef, useState, type ChangeEvent } from 'react'
import { Trash2, Upload } from 'lucide-react'
import { ApiError } from '../api/client'
import { deleteAvatar, uploadAvatar } from '../api/users'
import { useAuth } from '../context/useAuth'
import { Avatar } from './Avatar'

const MAX_BYTES = 5 * 1024 * 1024
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

export function AvatarSettingsCard() {
  const { user, updateUser } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  if (!user) return null

  async function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    if (!user) return
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setError(null)
    setNotice(null)

    if (!ALLOWED_TYPES.has(file.type)) {
      setError('Unsupported image type. Please choose a JPEG, PNG, or WebP file.')
      return
    }
    if (file.size > MAX_BYTES) {
      setError('Image exceeds the 5 MB limit.')
      return
    }

    setBusy(true)
    try {
      const res = await uploadAvatar(file)
      updateUser({ ...user, avatar_url: res.avatar_url })
      setNotice('Profile photo updated.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not upload profile photo.')
    } finally {
      setBusy(false)
    }
  }

  async function handleRemove() {
    if (!user || busy) return
    setError(null)
    setNotice(null)
    setBusy(true)
    try {
      await deleteAvatar()
      updateUser({ ...user, avatar_url: null })
      setNotice('Profile photo removed.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not remove profile photo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body gap-4">
        <div>
          <h2 className="card-title text-lg">Profile Photo</h2>
          <p className="text-xs text-base-content/60">JPEG, PNG, or WebP up to 5 MB.</p>
        </div>

        {error && (
          <div role="alert" className="alert alert-error alert-soft text-sm">
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div role="status" className="alert alert-success alert-soft text-sm">
            <span>{notice}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4">
          <Avatar username={user.username} avatarUrl={user.avatar_url} size="lg" />

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              aria-label="Upload profile photo"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              className="btn btn-outline btn-sm"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              {busy ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Upload className="size-4" />
              )}
              {user.avatar_url ? 'Change photo' : 'Upload photo'}
            </button>

            {user.avatar_url && (
              <button
                type="button"
                className="btn btn-ghost btn-sm text-error"
                disabled={busy}
                onClick={handleRemove}
              >
                <Trash2 className="size-4" />
                Remove
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
