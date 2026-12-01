import { apiFetch } from './client'
import type {
  CommentItem,
  Ingredient,
  Page,
  RecipeDetail,
  RecipeSummary,
} from './types'

export interface ListRecipesParams {
  page?: number
  limit?: number
  query?: string
  ingredientIds?: string[]
}

export function listRecipes(params: ListRecipesParams = {}): Promise<Page<RecipeSummary>> {
  const sp = new URLSearchParams()
  if (params.page) sp.set('page', String(params.page))
  if (params.limit) sp.set('limit', String(params.limit))
  if (params.query?.trim()) sp.set('query', params.query.trim())
  if (params.ingredientIds && params.ingredientIds.length > 0) {
    sp.set('ingredient_ids', params.ingredientIds.join(','))
  }
  const qs = sp.toString()
  return apiFetch<Page<RecipeSummary>>(`/api/recipes${qs ? `?${qs}` : ''}`)
}

export function listFeedRecipes(
  params: { page?: number; limit?: number } = {},
): Promise<Page<RecipeSummary>> {
  const sp = new URLSearchParams()
  if (params.page) sp.set('page', String(params.page))
  if (params.limit) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return apiFetch<Page<RecipeSummary>>(`/api/recipes/feed${qs ? `?${qs}` : ''}`)
}

export function getRecipe(id: string): Promise<RecipeDetail> {
  return apiFetch<RecipeDetail>(`/api/recipes/${id}`)
}

export function deleteRecipe(id: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${id}`, { method: 'DELETE' })
}

export function likeRecipe(id: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${id}/likes`, { method: 'POST' })
}

export function unlikeRecipe(id: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${id}/likes`, { method: 'DELETE' })
}

export function listComments(
  recipeId: string,
  params: { page?: number; limit?: number } = {},
): Promise<Page<CommentItem>> {
  const sp = new URLSearchParams()
  if (params.page) sp.set('page', String(params.page))
  if (params.limit) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return apiFetch<Page<CommentItem>>(`/api/recipes/${recipeId}/comments${qs ? `?${qs}` : ''}`)
}

export interface CommentResponse {
  id: string
  user_id: string
  recipe_id: string
  body: string
  created_at: string
  updated_at: string
}

export function createComment(recipeId: string, body: string): Promise<CommentResponse> {
  return apiFetch<CommentResponse>(`/api/recipes/${recipeId}/comments`, {
    method: 'POST',
    body: JSON.stringify({ body }),
  })
}

export function updateComment(commentId: string, body: string): Promise<CommentResponse> {
  return apiFetch<CommentResponse>(`/api/comments/${commentId}`, {
    method: 'PUT',
    body: JSON.stringify({ body }),
  })
}

export function deleteComment(commentId: string): Promise<void> {
  return apiFetch<void>(`/api/comments/${commentId}`, { method: 'DELETE' })
}

export function searchIngredients(query: string, limit = 8): Promise<Page<Ingredient>> {
  const sp = new URLSearchParams({ limit: String(limit) })
  if (query.trim()) sp.set('query', query.trim())
  return apiFetch<Page<Ingredient>>(`/api/ingredients?${sp.toString()}`)
}
