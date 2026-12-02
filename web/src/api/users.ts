import { apiFetch } from './client'
import type {
  LikedRecipe,
  Page,
  RecipeSummary,
  User,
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

export function uploadAvatar(file: File): Promise<{ avatar_url: string | null }> {
  const form = new FormData()
  form.append('image', file)
  return apiFetch<{ avatar_url: string | null }>('/api/users/avatar', {
    method: 'PUT',
    body: form,
  })
}

export function deleteAvatar(): Promise<void> {
  return apiFetch<void>('/api/users/avatar', { method: 'DELETE' })
}

export function updateUsername(username: string): Promise<User> {
  return apiFetch<User>('/api/users/profile', {
    method: 'PATCH',
    body: JSON.stringify({ username }),
  })
}

export function updatePassword(password: string, newPassword: string): Promise<User> {
  return apiFetch<User>('/api/users/password', {
    method: 'PATCH',
    body: JSON.stringify({ password, new_password: newPassword }),
  })
}

export function deleteAccount(password: string): Promise<void> {
  return apiFetch<void>('/api/users', {
    method: 'DELETE',
    body: JSON.stringify({ password }),
  })
}
