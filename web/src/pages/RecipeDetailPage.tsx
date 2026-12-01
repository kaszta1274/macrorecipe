import { useEffect, useState } from 'react'
import { ArrowLeft, Heart, Pencil, Trash2, Users, UtensilsCrossed } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError, mediaUrl } from '../api/client'
import { deleteRecipe, getRecipe, likeRecipe, unlikeRecipe } from '../api/recipes'
import type { RecipeDetail } from '../api/types'
import { Avatar } from '../components/Avatar'
import { ConfirmModal } from '../components/ConfirmModal'
import { RecipeComments } from '../components/RecipeComments'
import { RecipeNutrition } from '../components/RecipeNutrition'
import { useAuth } from '../context/useAuth'

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function RecipeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [recipe, setRecipe] = useState<RecipeDetail | null>(null)
  const [loadedId, setLoadedId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notFound, setNotFound] = useState(false)

  const [likeBusy, setLikeBusy] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deletingRecipe, setDeletingRecipe] = useState(false)

  const loading = Boolean(id) && loadedId !== id

  useEffect(() => {
    if (!id) return
    let active = true

    getRecipe(id)
      .then((data) => {
        if (!active) return
        setRecipe(data)
        setError(null)
        setNotFound(false)
      })
      .catch((err: unknown) => {
        if (!active) return
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true)
          setError(null)
        } else {
          setNotFound(false)
          setError(err instanceof ApiError ? err.message : 'Failed to load recipe.')
        }
      })
      .finally(() => {
        if (active) setLoadedId(id)
      })

    return () => {
      active = false
    }
  }, [id])

  async function handleToggleLike() {
    if (!recipe || likeBusy) return
    setLikeBusy(true)
    const prevLiked = recipe.liked_by_me
    const prevCount = recipe.likes_count
    const nextLiked = !prevLiked
    const nextCount = Math.max(0, prevCount + (nextLiked ? 1 : -1))
    setRecipe({ ...recipe, liked_by_me: nextLiked, likes_count: nextCount })

    try {
      if (nextLiked) {
        await likeRecipe(recipe.id)
      } else {
        await unlikeRecipe(recipe.id)
      }
    } catch {
      setRecipe((cur) => (cur ? { ...cur, liked_by_me: prevLiked, likes_count: prevCount } : null))
    } finally {
      setLikeBusy(false)
    }
  }

  async function handleDeleteRecipe() {
    if (!recipe || deletingRecipe) return
    setDeletingRecipe(true)
    try {
      await deleteRecipe(recipe.id)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not delete recipe.')
      setDeleteOpen(false)
    } finally {
      setDeletingRecipe(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
      </div>
    )
  }

  if (notFound) {
    return (
      <div className="card bg-base-100 border border-base-300 shadow-sm max-w-lg mx-auto">
        <div className="card-body items-center text-center py-12">
          <h1 className="card-title text-2xl">Recipe not found</h1>
          <p className="text-base-content/70">It may have been deleted or the link is invalid.</p>
          <Link to="/" className="btn btn-primary btn-sm mt-2">
            Back to Explore
          </Link>
        </div>
      </div>
    )
  }

  if (error || !recipe) {
    return (
      <div className="space-y-4">
        <div role="alert" className="alert alert-error alert-soft">
          <span>{error ?? 'Could not load recipe.'}</span>
        </div>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft className="size-4" />
          Back to Explore
        </Link>
      </div>
    )
  }

  const canManageRecipe = user?.id === recipe.author.id || user?.role === 'admin'
  const imgSrc = mediaUrl(recipe.image_url)

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft className="size-4" />
          Explore
        </Link>

        {canManageRecipe && (
          <div className="flex items-center gap-2">
            <Link to={`/recipes/${recipe.id}/edit`} className="btn btn-outline btn-sm">
              <Pencil className="size-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="btn btn-error btn-outline btn-sm"
            >
              <Trash2 className="size-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      <article className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden">
        {imgSrc ? (
          <figure className="max-h-96 bg-base-200 overflow-hidden">
            <img src={imgSrc} alt={recipe.name} className="w-full h-full object-cover" />
          </figure>
        ) : (
          <div className="h-44 bg-base-200 flex items-center justify-center text-base-content/25">
            <UtensilsCrossed className="size-12" aria-hidden="true" />
          </div>
        )}

        <div className="card-body gap-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold">{recipe.name}</h1>
              <p className="text-base-content/80">{recipe.description}</p>
            </div>

            <button
              type="button"
              onClick={handleToggleLike}
              disabled={likeBusy}
              className={`btn btn-sm gap-2 ${recipe.liked_by_me ? 'btn-error' : 'btn-outline'}`}
              aria-pressed={recipe.liked_by_me}
            >
              <Heart className={`size-4 ${recipe.liked_by_me ? 'fill-current' : ''}`} />
              <span>{recipe.likes_count}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-base-200 text-sm text-base-content/70">
            <Link
              to={`/users/${recipe.author.id}`}
              className="inline-flex items-center gap-2 font-medium text-base-content hover:link"
            >
              <Avatar
                username={recipe.author.username}
                avatarUrl={recipe.author.avatar_url}
                size="sm"
              />
              <span>{recipe.author.username}</span>
            </Link>
            <span className="inline-flex items-center gap-1">
              <Users className="size-4" />
              {recipe.portions} {recipe.portions === 1 ? 'portion' : 'portions'}
            </span>
            <span>Posted {formatDate(recipe.created_at)}</span>
          </div>
        </div>
      </article>

      <RecipeNutrition
        portions={recipe.portions}
        macrosPerPortion={recipe.macros_per_portion}
        macrosTotal={recipe.macros_total}
        ingredients={recipe.ingredients}
      />

      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body gap-2">
          <h2 className="card-title text-xl">Instructions</h2>
          <p className="whitespace-pre-line leading-relaxed text-base-content/90">
            {recipe.instructions}
          </p>
        </div>
      </section>

      <RecipeComments
        key={recipe.id}
        recipeId={recipe.id}
        initialCount={recipe.comments_count}
      />

      <ConfirmModal
        open={deleteOpen}
        title="Delete recipe?"
        message={`"${recipe.name}" will be permanently deleted.`}
        busy={deletingRecipe}
        onConfirm={handleDeleteRecipe}
        onCancel={() => setDeleteOpen(false)}
      />
    </div>
  )
}
