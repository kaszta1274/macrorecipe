import { useEffect, useRef, useState } from 'react'
import { Plus, PlusCircle, Search, SlidersHorizontal, X } from 'lucide-react'
import { Link } from 'react-router'
import { ApiError } from '../api/client'
import { listRecipes, searchIngredients } from '../api/recipes'
import type { Ingredient, RecipeSummary } from '../api/types'
import { RecipeCard } from '../components/RecipeCard'

const PAGE_LIMIT = 12

export function ExplorePage() {
  const [searchInput, setSearchInput] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')

  const [selectedIngredients, setSelectedIngredients] = useState<Ingredient[]>([])
  const [ingredientQuery, setIngredientQuery] = useState('')
  const [ingredientOptions, setIngredientOptions] = useState<Ingredient[]>([])
  const [ingredientMenuOpen, setIngredientMenuOpen] = useState(false)
  const [loadingIngredients, setLoadingIngredients] = useState(false)
  const pickerRef = useRef<HTMLDivElement>(null)

  const [recipes, setRecipes] = useState<RecipeSummary[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadedKey, setLoadedKey] = useState<string | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const id = setTimeout(() => setDebouncedQuery(searchInput.trim()), 250)
    return () => clearTimeout(id)
  }, [searchInput])

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setIngredientMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    if (!ingredientMenuOpen) return
    let active = true
    const id = setTimeout(() => {
      setLoadingIngredients(true)
      searchIngredients(ingredientQuery, 8)
        .then((res) => {
          if (active) setIngredientOptions(res.items)
        })
        .catch(() => {
          if (active) setIngredientOptions([])
        })
        .finally(() => {
          if (active) setLoadingIngredients(false)
        })
    }, 150)

    return () => {
      active = false
      clearTimeout(id)
    }
  }, [ingredientQuery, ingredientMenuOpen])

  const selectedIdsKey = selectedIngredients.map((i) => i.id).join(',')
  const requestKey = `${debouncedQuery}|${selectedIdsKey}`
  const loading = loadedKey !== requestKey

  useEffect(() => {
    let active = true
    const ids = selectedIdsKey ? selectedIdsKey.split(',') : []

    listRecipes({ page: 1, limit: PAGE_LIMIT, query: debouncedQuery, ingredientIds: ids })
      .then((res) => {
        if (!active) return
        setRecipes(res.items)
        setPage(res.page)
        setHasMore(res.has_more)
        setError(null)
      })
      .catch((err: unknown) => {
        if (!active) return
        setError(err instanceof ApiError ? err.message : 'Failed to load recipes.')
      })
      .finally(() => {
        if (active) setLoadedKey(requestKey)
      })

    return () => {
      active = false
    }
  }, [debouncedQuery, selectedIdsKey, requestKey])

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return
    setLoadingMore(true)
    setError(null)
    try {
      const nextPage = page + 1
      const res = await listRecipes({
        page: nextPage,
        limit: PAGE_LIMIT,
        query: debouncedQuery,
        ingredientIds: selectedIngredients.map((i) => i.id),
      })
      setRecipes((prev) => [...prev, ...res.items])
      setPage(res.page)
      setHasMore(res.has_more)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load more recipes.')
    } finally {
      setLoadingMore(false)
    }
  }

  function addIngredient(ing: Ingredient) {
    if (!selectedIngredients.some((item) => item.id === ing.id)) {
      setSelectedIngredients((prev) => [...prev, ing])
    }
    setIngredientQuery('')
    setIngredientMenuOpen(false)
  }

  function removeIngredient(id: string) {
    setSelectedIngredients((prev) => prev.filter((item) => item.id !== id))
  }

  function clearFilters() {
    setSearchInput('')
    setDebouncedQuery('')
    setSelectedIngredients([])
    setIngredientQuery('')
  }

  const availableOptions = ingredientOptions.filter(
    (opt) => !selectedIngredients.some((sel) => sel.id === opt.id),
  )
  const hasFilters = searchInput.trim() !== '' || selectedIngredients.length > 0

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Explore Recipes</h1>
          <p className="text-sm text-base-content/70">
            Browse recipes with calculated macros or filter by ingredients.
          </p>
        </div>
        <Link to="/recipes/new" className="btn btn-primary btn-sm">
          <PlusCircle className="size-4" />
          New Recipe
        </Link>
      </div>

      <section className="card bg-base-100 border border-base-300 shadow-sm">
        <div className="card-body p-4 gap-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <label className="input w-full">
              <Search className="size-4 text-base-content/50" />
              <input
                type="search"
                placeholder="Search recipes by name..."
                aria-label="Search recipes by name"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </label>

            <div className="relative" ref={pickerRef}>
              <label className="input w-full">
                <SlidersHorizontal className="size-4 text-base-content/50" />
                <input
                  type="text"
                  placeholder="Filter by ingredient (AND)..."
                  aria-label="Filter by ingredient"
                  value={ingredientQuery}
                  onFocus={() => setIngredientMenuOpen(true)}
                  onChange={(e) => {
                    setIngredientQuery(e.target.value)
                    setIngredientMenuOpen(true)
                  }}
                />
              </label>

              {ingredientMenuOpen && (
                <div className="absolute left-0 right-0 top-full mt-1 z-20 bg-base-100 border border-base-300 rounded-box shadow-lg max-h-60 overflow-y-auto">
                  {loadingIngredients ? (
                    <div className="p-3 text-center">
                      <span className="loading loading-spinner loading-sm" />
                    </div>
                  ) : availableOptions.length === 0 ? (
                    <p className="p-3 text-sm text-base-content/60">No matching ingredients.</p>
                  ) : (
                    <ul className="menu menu-sm p-1">
                      {availableOptions.map((ing) => (
                        <li key={ing.id}>
                          <button type="button" onClick={() => addIngredient(ing)}>
                            <Plus className="size-3.5" />
                            <span>{ing.name}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>

          {hasFilters && (
            <div className="flex flex-wrap items-center gap-2">
              {selectedIngredients.map((ing) => (
                <span key={ing.id} className="badge badge-primary gap-1 py-3">
                  {ing.name}
                  <button
                    type="button"
                    onClick={() => removeIngredient(ing.id)}
                    aria-label={`Remove ${ing.name}`}
                    className="hover:opacity-75"
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              ))}
              <button type="button" onClick={clearFilters} className="btn btn-ghost btn-xs">
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>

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
            <h2 className="card-title">No recipes found</h2>
            <p className="text-base-content/70 max-w-md">
              {hasFilters
                ? 'Try removing an ingredient filter or searching with a different keyword.'
                : 'Be the first to share a recipe with automatic macro tracking.'}
            </p>
            {hasFilters ? (
              <button type="button" onClick={clearFilters} className="btn btn-outline btn-sm mt-2">
                Clear filters
              </button>
            ) : (
              <Link to="/recipes/new" className="btn btn-primary btn-sm mt-2">
                Create a recipe
              </Link>
            )}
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
