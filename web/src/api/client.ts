export type UserRole = 'user' | 'admin'

export interface User {
  id: string
  email: string
  username: string
  role: UserRole
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface LoginResponse extends User {
  token: string
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const data: unknown = await res.json()
    if (
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof data.error === 'string' &&
      data.error !== ''
    ) {
      return data.error
    }
  } catch {
    // Non-JSON error body; fall back to status text.
  }
  return res.statusText || `Request failed (${res.status})`
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const res = await fetch(`${API_BASE}/api/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res))
  }
  return (await res.json()) as LoginResponse
}

export async function logout(): Promise<void> {
  const res = await fetch(`${API_BASE}/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  })
  if (!res.ok && res.status !== 204) {
    throw new ApiError(res.status, await readErrorMessage(res))
  }
}

// Deduplicate concurrent refresh calls (e.g. React StrictMode double-mount) so
// rotating refresh tokens don't trip server-side replay revocation.
let refreshInFlight: Promise<LoginResponse | null> | null = null

export function refreshSession(): Promise<LoginResponse | null> {
  if (!refreshInFlight) {
    refreshInFlight = fetchRefresh().finally(() => {
      refreshInFlight = null
    })
  }
  return refreshInFlight
}

async function fetchRefresh(): Promise<LoginResponse | null> {
  const res = await fetch(`${API_BASE}/api/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
  })
  if (res.status === 401) {
    return null
  }
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res))
  }
  return (await res.json()) as LoginResponse
}
