import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { listUserFollowers, listUserFollowing } from '../api/users'
import type { UserListItem } from '../api/types'
import { Avatar } from './Avatar'
import { FollowButton } from './FollowButton'

const PAGE_LIMIT = 20

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

interface ProfileFollowListProps {
  userId: string
  kind: 'followers' | 'following'
  onOwnFollowingChange?: (delta: number) => void
}

export function ProfileFollowList({
  userId,
  kind,
  onOwnFollowingChange,
}: ProfileFollowListProps) {
  const [items, setItems] = useState<UserListItem[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    const fetchPage = kind === 'followers' ? listUserFollowers : listUserFollowing

    fetchPage(userId, { page: 1, limit: PAGE_LIMIT })
      .then((res) => {
        if (!active) return
        setItems(res.items)
        setPage(res.page)
        setHasMore(res.has_more)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Failed to load users.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [userId, kind])

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    setError(null)
    try {
      const fetchPage = kind === 'followers' ? listUserFollowers : listUserFollowing
      const res = await fetchPage(userId, { page: page + 1, limit: PAGE_LIMIT })
      setItems((prev) => [...prev, ...res.items])
      setPage(res.page)
      setHasMore(res.has_more)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load more users.')
    } finally {
      setLoadingMore(false)
    }
  }

  function handleFollowToggle(targetId: string, nextFollowed: boolean) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === targetId ? { ...item, followed_by_me: nextFollowed } : item,
      ),
    )
    onOwnFollowingChange?.(nextFollowed ? 1 : -1)
  }

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <span className="loading loading-spinner loading-md text-primary" aria-label="Loading" />
      </div>
    )
  }

  if (error) {
    return (
      <div role="alert" className="alert alert-error alert-soft text-sm">
        <span>{error}</span>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body items-center text-center py-10">
          <p className="text-base-content/70">
            {kind === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <ul className="card bg-base-100 border border-base-300 shadow-sm divide-y divide-base-200">
        {items.map((person) => (
          <li key={person.id} className="flex items-center justify-between gap-3 p-4">
            <Link
              to={`/users/${person.id}`}
              className="flex items-center gap-3 min-w-0 hover:opacity-80"
            >
              <Avatar username={person.username} avatarUrl={person.avatar_url} size="md" />
              <div className="min-w-0">
                <p className="font-semibold truncate">{person.username}</p>
                <p className="text-xs text-base-content/60">
                  Since {formatDate(person.followed_at)}
                </p>
              </div>
            </Link>

            <FollowButton
              targetUserId={person.id}
              followed={person.followed_by_me}
              size="xs"
              onChange={(next) => handleFollowToggle(person.id, next)}
            />
          </li>
        ))}
      </ul>

      {hasMore && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="btn btn-outline btn-sm"
          >
            {loadingMore && <span className="loading loading-spinner loading-xs" />}
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  )
}
