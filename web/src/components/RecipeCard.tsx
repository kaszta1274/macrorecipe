import { useState } from 'react'
import { Heart, MessageCircle, UtensilsCrossed } from 'lucide-react'
import { Link } from 'react-router'
import { mediaUrl } from '../api/client'
import { likeRecipe, unlikeRecipe } from '../api/recipes'
import type { RecipeSummary } from '../api/types'
import { Avatar } from './Avatar'
import { MacroBadges } from './MacroBadges'

interface RecipeCardProps {
  recipe: RecipeSummary
  onLikeChange?: (recipeId: string, liked: boolean, likesCount: number) => void
}

export function RecipeCard({ recipe, onLikeChange }: RecipeCardProps) {
  const [liked, setLiked] = useState(recipe.liked_by_me)
  const [likesCount, setLikesCount] = useState(recipe.likes_count)
  const [busy, setBusy] = useState(false)

  const imgSrc = mediaUrl(recipe.image_url)

  async function handleToggleLike() {
    if (busy) return
    setBusy(true)
    const nextLiked = !liked
    const nextCount = Math.max(0, likesCount + (nextLiked ? 1 : -1))
    setLiked(nextLiked)
    setLikesCount(nextCount)
    try {
      if (nextLiked) {
        await likeRecipe(recipe.id)
      } else {
        await unlikeRecipe(recipe.id)
      }
      onLikeChange?.(recipe.id, nextLiked, nextCount)
    } catch {
      setLiked(liked)
      setLikesCount(likesCount)
    } finally {
      setBusy(false)
    }
  }

  return (
    <article className="card bg-base-100 border border-base-300 shadow-sm overflow-hidden flex flex-col">
      <Link to={`/recipes/${recipe.id}`} className="block aspect-video bg-base-200 overflow-hidden">
        {imgSrc ? (
          <img
            src={imgSrc}
            alt={recipe.name}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-base-content/25">
            <UtensilsCrossed className="size-10" aria-hidden="true" />
          </div>
        )}
      </Link>

      <div className="card-body p-4 gap-3 flex-1 flex flex-col">
        <div className="flex-1">
          <Link to={`/recipes/${recipe.id}`} className="card-title text-lg hover:link leading-snug">
            {recipe.name}
          </Link>
          <p className="text-sm text-base-content/70 line-clamp-2 mt-1">{recipe.description}</p>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-wide text-base-content/50 mb-1">
            Per portion ({recipe.portions} {recipe.portions === 1 ? 'serving' : 'servings'})
          </p>
          <MacroBadges macros={recipe.macros_per_portion} />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-base-200">
          <Link
            to={`/users/${recipe.author.id}`}
            className="inline-flex items-center gap-2 min-w-0 hover:opacity-80"
          >
            <Avatar username={recipe.author.username} avatarUrl={recipe.author.avatar_url} size="xs" />
            <span className="text-sm font-medium truncate">{recipe.author.username}</span>
          </Link>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleToggleLike}
              disabled={busy}
              className={`btn btn-ghost btn-xs gap-1 ${liked ? 'text-error' : 'text-base-content/70'}`}
              aria-label={liked ? 'Unlike recipe' : 'Like recipe'}
              aria-pressed={liked}
            >
              <Heart className={`size-4 ${liked ? 'fill-current' : ''}`} />
              <span>{likesCount}</span>
            </button>
            <Link
              to={`/recipes/${recipe.id}#comments`}
              className="btn btn-ghost btn-xs gap-1 text-base-content/70"
              aria-label={`${recipe.comments_count} comments`}
            >
              <MessageCircle className="size-4" />
              <span>{recipe.comments_count}</span>
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}
