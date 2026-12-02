import { useState } from 'react'
import { UserCheck, UserPlus } from 'lucide-react'
import { followUser, unfollowUser } from '../api/users'
import { useAuth } from '../context/useAuth'

interface FollowButtonProps {
  targetUserId: string
  followed: boolean
  size?: 'xs' | 'sm'
  onChange?: (nextFollowed: boolean) => void
}

export function FollowButton({
  targetUserId,
  followed,
  size = 'sm',
  onChange,
}: FollowButtonProps) {
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)

  if (!user || user.id === targetUserId) return null

  async function handleToggle() {
    if (busy) return
    setBusy(true)
    const next = !followed
    onChange?.(next)
    try {
      if (next) {
        await followUser(targetUserId)
      } else {
        await unfollowUser(targetUserId)
      }
    } catch {
      onChange?.(followed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      className={`btn ${size === 'xs' ? 'btn-xs' : 'btn-sm'} ${
        followed ? 'btn-outline' : 'btn-primary'
      }`}
      aria-pressed={followed}
    >
      {busy ? (
        <span className="loading loading-spinner loading-xs" />
      ) : followed ? (
        <UserCheck className="size-4" />
      ) : (
        <UserPlus className="size-4" />
      )}
      {followed ? 'Following' : 'Follow'}
    </button>
  )
}
