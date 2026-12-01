import { apiFetch } from './client'
import type {
  CommentItem,
  Ingredient,
  Page,
  Recipe,
  RecipeDetail,
  RecipeSummary,
} from './types'

export interface RecipePayload {
  name: string
  description: string
  instructions: string
  portions: number
}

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

export function createRecipe(payload: RecipePayload): Promise<Recipe> {
  return apiFetch<Recipe>('/api/recipes', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function updateRecipe(id: string, payload: RecipePayload): Promise<Recipe> {
  return apiFetch<Recipe>(`/api/recipes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })
}

export function deleteRecipe(id: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${id}`, { method: 'DELETE' })
}

export function addRecipeIngredient(
  recipeId: string,
  ingredientId: string,
  amount: number,
): Promise<void> {
  return apiFetch<void>(`/api/recipes/${recipeId}/ingredients`, {
    method: 'POST',
    body: JSON.stringify({ ingredient_id: ingredientId, amount }),
  })
}

export function updateRecipeIngredient(
  recipeId: string,
  ingredientId: string,
  amount: number,
): Promise<void> {
  return apiFetch<void>(`/api/recipes/${recipeId}/ingredients/${ingredientId}`, {
    method: 'PUT',
    body: JSON.stringify({ amount }),
  })
}

export function deleteRecipeIngredient(recipeId: string, ingredientId: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${recipeId}/ingredients/${ingredientId}`, {
    method: 'DELETE',
  })
}

export function uploadRecipeImage(
  recipeId: string,
  file: File,
): Promise<{ image_url: string | null }> {
  const form = new FormData()
  form.append('image', file)
  return apiFetch<{ image_url: string | null }>(`/api/recipes/${recipeId}/image`, {
    method: 'PUT',
    body: form,
  })
}

export function deleteRecipeImage(recipeId: string): Promise<void> {
  return apiFetch<void>(`/api/recipes/${recipeId}/image`, { method: 'DELETE' })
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
