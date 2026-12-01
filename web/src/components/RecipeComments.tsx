import { useEffect, useState, type SubmitEvent } from 'react'
import { Pencil, Send, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { createComment, deleteComment, listComments, updateComment } from '../api/recipes'
import type { CommentItem } from '../api/types'
import { useAuth } from '../context/useAuth'
import { Avatar } from './Avatar'
import { ConfirmModal } from './ConfirmModal'

const COMMENTS_LIMIT = 10

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

interface RecipeCommentsProps {
  recipeId: string
  initialCount: number
}

export function RecipeComments({ recipeId, initialCount }: RecipeCommentsProps) {
  const { user } = useAuth()

  const [comments, setComments] = useState<CommentItem[]>([])
  const [count, setCount] = useState(initialCount)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadedRecipeId, setLoadedRecipeId] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)

  const [body, setBody] = useState('')
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingBody, setEditingBody] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [toDelete, setToDelete] = useState<CommentItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loading = loadedRecipeId !== recipeId

  useEffect(() => {
    let active = true
    listComments(recipeId, { page: 1, limit: COMMENTS_LIMIT })
      .then((res) => {
        if (!active) return
        setComments(res.items)
        setPage(res.page)
        setHasMore(res.has_more)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Could not load comments.')
      })
      .finally(() => {
        if (active) setLoadedRecipeId(recipeId)
      })
    return () => {
      active = false
    }
  }, [recipeId])

  async function handlePost(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) return
    const trimmed = body.trim()
    if (!trimmed) return

    setPosting(true)
    setError(null)
    try {
      const created = await createComment(recipeId, trimmed)
      const item: CommentItem = {
        id: created.id,
        user_id: user.id,
        username: user.username,
        avatar_url: user.avatar_url,
        recipe_id: recipeId,
        body: created.body,
        created_at: created.created_at,
        updated_at: created.updated_at,
      }
      setComments((prev) => [item, ...prev])
      setCount((c) => c + 1)
      setBody('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not post comment.')
    } finally {
      setPosting(false)
    }
  }

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    try {
      const res = await listComments(recipeId, { page: page + 1, limit: COMMENTS_LIMIT })
      setComments((prev) => [...prev, ...res.items])
      setPage(res.page)
      setHasMore(res.has_more)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load more comments.')
    } finally {
      setLoadingMore(false)
    }
  }

  async function handleSaveEdit(commentId: string) {
    const trimmed = editingBody.trim()
    if (!trimmed || savingEdit) return
    setSavingEdit(true)
    setError(null)
    try {
      const updated = await updateComment(commentId, trimmed)
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId ? { ...c, body: updated.body, updated_at: updated.updated_at } : c,
        ),
      )
      setEditingId(null)
      setEditingBody('')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update comment.')
    } finally {
      setSavingEdit(false)
    }
  }

  async function handleConfirmDelete() {
    if (!toDelete || deleting) return
    setDeleting(true)
    setError(null)
    try {
      await deleteComment(toDelete.id)
      setComments((prev) => prev.filter((c) => c.id !== toDelete.id))
      setCount((c) => Math.max(0, c - 1))
      setToDelete(null)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete comment.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <section id="comments" className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body gap-4">
        <h2 className="card-title text-xl">Comments ({count})</h2>

        {error && (
          <div role="alert" className="alert alert-error alert-soft text-sm">
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handlePost} className="space-y-2">
          <textarea
            className="textarea w-full"
            rows={3}
            maxLength={1000}
            placeholder="Write a comment..."
            aria-label="Write a comment"
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={posting || body.trim() === ''}
            >
              {posting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <Send className="size-3.5" />
              )}
              Post comment
            </button>
          </div>
        </form>

        {loading ? (
          <div className="flex justify-center py-6">
            <span className="loading loading-spinner loading-md text-primary" aria-label="Loading" />
          </div>
        ) : comments.length === 0 ? (
          <p className="text-sm text-base-content/60">No comments yet. Start the discussion!</p>
        ) : (
          <ul className="divide-y divide-base-200">
            {comments.map((comment) => {
              const isOwner = user?.id === comment.user_id
              const canDelete = isOwner || user?.role === 'admin'
              const isEditing = editingId === comment.id

              return (
                <li key={comment.id} className="py-4 first:pt-2 last:pb-0 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Link
                        to={`/users/${comment.user_id}`}
                        className="inline-flex items-center gap-2 font-medium text-sm hover:link"
                      >
                        <Avatar
                          username={comment.username}
                          avatarUrl={comment.avatar_url}
                          size="xs"
                        />
                        <span className="truncate">{comment.username}</span>
                      </Link>
                      <span className="text-xs text-base-content/50">
                        {formatDate(comment.created_at)}
                      </span>
                    </div>

                    {!isEditing && (isOwner || canDelete) && (
                      <div className="flex items-center gap-1">
                        {isOwner && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs"
                            aria-label="Edit comment"
                            onClick={() => {
                              setEditingId(comment.id)
                              setEditingBody(comment.body)
                              setError(null)
                            }}
                          >
                            <Pencil className="size-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs text-error"
                            aria-label="Delete comment"
                            onClick={() => setToDelete(comment)}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="space-y-2">
                      <textarea
                        className="textarea w-full"
                        rows={2}
                        maxLength={1000}
                        value={editingBody}
                        onChange={(e) => setEditingBody(e.target.value)}
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          className="btn btn-ghost btn-xs"
                          disabled={savingEdit}
                          onClick={() => {
                            setEditingId(null)
                            setEditingBody('')
                          }}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-xs"
                          disabled={savingEdit || editingBody.trim() === ''}
                          onClick={() => handleSaveEdit(comment.id)}
                        >
                          {savingEdit && <span className="loading loading-spinner loading-xs" />}
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm whitespace-pre-line text-base-content/90">
                      {comment.body}
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
        )}

        {hasMore && (
          <div className="flex justify-center pt-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore && <span className="loading loading-spinner loading-xs" />}
              {loadingMore ? 'Loading...' : 'Load more comments'}
            </button>
          </div>
        )}
      </div>

      <ConfirmModal
        open={toDelete !== null}
        title="Delete comment?"
        message="This comment will be permanently removed."
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  )
}
