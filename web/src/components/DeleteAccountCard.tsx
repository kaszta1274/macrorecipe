import { useState, type SubmitEvent } from 'react'
import { AlertTriangle, Trash2 } from 'lucide-react'
import { ApiError } from '../api/client'
import { deleteAccount } from '../api/users'
import { useAuth } from '../context/useAuth'

export function DeleteAccountCard() {
  const { clearSession } = useAuth()

  const [modalOpen, setModalOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  function openModal() {
    setPassword('')
    setError(null)
    setModalOpen(true)
  }

  function closeModal() {
    if (deleting) return
    setModalOpen(false)
    setPassword('')
    setError(null)
  }

  async function handleConfirmDelete(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (deleting) return
    setError(null)
    setDeleting(true)
    try {
      await deleteAccount(password)
      clearSession('Your account has been permanently deleted.')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete account.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section className="card bg-base-100 border border-error/40 shadow-sm">
      <div className="card-body gap-3">
        <div className="flex items-center gap-2 text-error">
          <AlertTriangle className="size-5" aria-hidden="true" />
          <h2 className="card-title text-lg">Danger Zone</h2>
        </div>
        <p className="text-sm text-base-content/70">
          Permanently delete your account along with all of your recipes, likes, comments, and
          follows. This action cannot be undone.
        </p>
        <div>
          <button type="button" onClick={openModal} className="btn btn-error btn-outline btn-sm">
            <Trash2 className="size-4" />
            Delete account
          </button>
        </div>
      </div>

      {modalOpen && (
        <dialog className="modal modal-open" open>
          <div className="modal-box">
            <h3 className="font-bold text-lg text-error">Delete your account?</h3>
            <p className="py-2 text-sm text-base-content/80">
              Enter your current password to permanently delete your account and all your data.
            </p>

            <form onSubmit={handleConfirmDelete} className="space-y-3 mt-2">
              {error && (
                <div role="alert" className="alert alert-error alert-soft text-sm">
                  <span>{error}</span>
                </div>
              )}

              <fieldset className="fieldset">
                <label className="label" htmlFor="delete-account-password">
                  Current password
                </label>
                <input
                  id="delete-account-password"
                  type="password"
                  className="input w-full"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </fieldset>

              <div className="modal-action">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeModal}
                  disabled={deleting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-error"
                  disabled={deleting || password === ''}
                >
                  {deleting && <span className="loading loading-spinner loading-xs" />}
                  {deleting ? 'Deleting...' : 'Delete permanently'}
                </button>
              </div>
            </form>
          </div>
          <form method="dialog" className="modal-backdrop">
            <button type="button" onClick={closeModal} aria-label="Close">
              close
            </button>
          </form>
        </dialog>
      )}
    </section>
  )
}
