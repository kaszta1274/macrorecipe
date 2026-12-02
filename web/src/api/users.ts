import { apiFetch } from './client'
import type {
  LikedRecipe,
  Page,
  RecipeSummary,
  UserListItem,
  UserPublicProfile,
} from './types'

function pageQuery(params: { page?: number; limit?: number } = {}): string {
  const sp = new URLSearchParams()
  if (params.page) sp.set('page', String(params.page))
  if (params.limit) sp.set('limit', String(params.limit))
  const qs = sp.toString()
  return qs ? `?${qs}` : ''
}

export function getUserProfile(id: string): Promise<UserPublicProfile> {
  return apiFetch<UserPublicProfile>(`/api/users/${id}`)
}

export function followUser(id: string): Promise<void> {
  return apiFetch<void>(`/api/users/${id}/follow`, { method: 'POST' })
}

export function unfollowUser(id: string): Promise<void> {
  return apiFetch<void>(`/api/users/${id}/follow`, { method: 'DELETE' })
}

export function listUserRecipes(
  id: string,
  params: { page?: number; limit?: number } = {},
): Promise<Page<RecipeSummary>> {
  return apiFetch<Page<RecipeSummary>>(`/api/users/${id}/recipes${pageQuery(params)}`)
}

export function listUserLikes(
  id: string,
  params: { page?: number; limit?: number } = {},
): Promise<Page<LikedRecipe>> {
  return apiFetch<Page<LikedRecipe>>(`/api/users/${id}/likes${pageQuery(params)}`)
}

export function listUserFollowers(
  id: string,
  params: { page?: number; limit?: number } = {},
): Promise<Page<UserListItem>> {
  return apiFetch<Page<UserListItem>>(`/api/users/${id}/followers${pageQuery(params)}`)
}

export function listUserFollowing(
  id: string,
  params: { page?: number; limit?: number } = {},
): Promise<Page<UserListItem>> {
  return apiFetch<Page<UserListItem>>(`/api/users/${id}/following${pageQuery(params)}`)
}
