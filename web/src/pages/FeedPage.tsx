import { useEffect, useState } from 'react'
import { Compass } from 'lucide-react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { listFeedRecipes } from '../api/recipes'
import type { RecipeSummary } from '../api/types'
import { RecipeCard } from '../components/RecipeCard'

const PAGE_LIMIT = 12

export function FeedPage() {
  const [recipes, setRecipes] = useState<RecipeSummary[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    listFeedRecipes({ page: 1, limit: PAGE_LIMIT })
      .then((res) => {
        if (!active) return
        setRecipes(res.items)
        setPage(res.page)
        setHasMore(res.has_more)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Failed to load feed.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    setError(null)
    try {
      const res = await listFeedRecipes({ page: page + 1, limit: PAGE_LIMIT })
      setRecipes((prev) => [...prev, ...res.items])
      setPage(res.page)
      setHasMore(res.has_more)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load more recipes.')
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Following Feed</h1>
        <p className="text-sm text-base-content/70">Newest recipes from cooks you follow.</p>
      </div>

      {error && (
        <div role="alert" className="alert alert-error alert-soft">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
        </div>
      ) : recipes.length === 0 ? (
        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body items-center text-center py-12">
            <h2 className="card-title">Your feed is empty</h2>
            <p className="text-base-content/70 max-w-md">
              Follow other cooks from their recipes or profiles to see their latest dishes here.
            </p>
            <Link to="/" className="btn btn-primary btn-sm mt-2">
              <Compass className="size-4" />
              Explore Recipes
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn btn-outline"
              >
                {loadingMore && <span className="loading loading-spinner loading-sm" />}
                {loadingMore ? 'Loading...' : 'Load more'}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
