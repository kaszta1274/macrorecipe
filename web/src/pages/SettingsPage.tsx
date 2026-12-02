import { useState, type SubmitEvent } from 'react'
import { KeyRound, Save, User as UserIcon } from 'lucide-react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { updatePassword, updateUsername } from '../api/users'
import { AvatarSettingsCard } from '../components/AvatarSettingsCard'
import { DeleteAccountCard } from '../components/DeleteAccountCard'
import { useAuth } from '../context/useAuth'

export function SettingsPage() {
  const { user, updateUser, clearSession } = useAuth()

  const [username, setUsername] = useState(user?.username ?? '')
  const [savingUsername, setSavingUsername] = useState(false)
  const [usernameError, setUsernameError] = useState<string | null>(null)
  const [usernameNotice, setUsernameNotice] = useState<string | null>(null)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordError, setPasswordError] = useState<string | null>(null)

  if (!user) return null

  async function handleUsernameSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) return
    setUsernameError(null)
    setUsernameNotice(null)

    const trimmed = username.trim()
    if (trimmed === user.username) {
      setUsernameNotice('Username is unchanged.')
      return
    }

    setSavingUsername(true)
    try {
      const updated = await updateUsername(trimmed)
      updateUser(updated)
      setUsername(updated.username)
      setUsernameNotice('Username updated.')
    } catch (err) {
      setUsernameError(err instanceof ApiError ? err.message : 'Could not update username.')
    } finally {
      setSavingUsername(false)
    }
  }

  async function handlePasswordSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setPasswordError(null)

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.')
      return
    }

    setSavingPassword(true)
    try {
      await updatePassword(currentPassword, newPassword)
      // Backend revokes all refresh tokens on password change; ProtectedRoute redirects to /login.
      clearSession('Password updated. Please sign in with your new password.')
    } catch (err) {
      setPasswordError(err instanceof ApiError ? err.message : 'Could not update password.')
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold">Account Settings</h1>
          <p className="text-sm text-base-content/70">
            Manage your profile photo, username, password, and account.
          </p>
        </div>
        <Link to={`/users/${user.id}`} className="btn btn-outline btn-sm">
          <UserIcon className="size-4" />
          View Profile
        </Link>
      </div>

      <AvatarSettingsCard />

      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <form onSubmit={handleUsernameSubmit} className="card-body gap-3">
          <h2 className="card-title text-lg">Profile</h2>

          {usernameError && (
            <div role="alert" className="alert alert-error alert-soft text-sm">
              <span>{usernameError}</span>
            </div>
          )}
          {usernameNotice && (
            <div role="status" className="alert alert-success alert-soft text-sm">
              <span>{usernameNotice}</span>
            </div>
          )}

          <fieldset className="fieldset">
            <label className="label" htmlFor="settings-email">
              Email
            </label>
            <input
              id="settings-email"
              type="email"
              className="input w-full"
              value={user.email}
              disabled
            />

            <label className="label mt-2" htmlFor="settings-username">
              Username
            </label>
            <input
              id="settings-username"
              type="text"
              className="input w-full"
              minLength={3}
              maxLength={30}
              pattern="[A-Za-z0-9]+"
              title="3 to 30 letters or numbers"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </fieldset>

          <div className="flex justify-end">
            <button type="submit" className="btn btn-primary btn-sm" disabled={savingUsername}>
              {savingUsername ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Save className="size-4" />
              )}
              {savingUsername ? 'Saving...' : 'Save username'}
            </button>
          </div>
        </form>
      </section>

      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <form onSubmit={handlePasswordSubmit} className="card-body gap-3">
          <div>
            <h2 className="card-title text-lg">Change Password</h2>
            <p className="text-xs text-base-content/60">
              Changing your password signs you out of all active sessions.
            </p>
          </div>

          {passwordError && (
            <div role="alert" className="alert alert-error alert-soft text-sm">
              <span>{passwordError}</span>
            </div>
          )}

          <fieldset className="fieldset">
            <label className="label" htmlFor="settings-current-password">
              Current password
            </label>
            <input
              id="settings-current-password"
              type="password"
              className="input w-full"
              autoComplete="current-password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />

            <label className="label mt-2" htmlFor="settings-new-password">
              New password
            </label>
            <input
              id="settings-new-password"
              type="password"
              className="input w-full"
              placeholder="At least 8 characters"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <label className="label mt-2" htmlFor="settings-confirm-password">
              Confirm new password
            </label>
            <input
              id="settings-confirm-password"
              type="password"
              className="input w-full"
              autoComplete="new-password"
              minLength={8}
              maxLength={128}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </fieldset>

          <div className="flex justify-end">
            <button type="submit" className="btn btn-primary btn-sm" disabled={savingPassword}>
              {savingPassword ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <KeyRound className="size-4" />
              )}
              {savingPassword ? 'Updating...' : 'Update password'}
            </button>
          </div>
        </form>
      </section>

      <DeleteAccountCard />
    </div>
  )
}
