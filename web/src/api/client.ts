import type { LoginResponse, User } from './types'

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')

export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`
}

interface AuthBridge {
  getToken: () => string | null
  onSession: (session: LoginResponse) => void
  onExpired: () => void
}

let authBridge: AuthBridge | null = null

export function configureAuthBridge(bridge: AuthBridge | null): void {
  authBridge = bridge
}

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

export async function register(
  email: string,
  username: string,
  password: string,
): Promise<User> {
  const res = await fetch(`${API_BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, username, password }),
  })
  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res))
  }
  return (await res.json()) as User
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

// Deduplicate concurrent refresh calls (e.g. React StrictMode double-mount or parallel 401s)
// so rotating refresh tokens don't trip server-side replay revocation.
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

function buildHeaders(init: RequestInit | undefined, token: string | null): Headers {
  const headers = new Headers(init?.headers)
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (typeof init?.body === 'string' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return headers
}

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${API_BASE}${path}`
  let res = await fetch(url, {
    ...init,
    headers: buildHeaders(init, authBridge?.getToken() ?? null),
  })

  if (res.status === 401 && authBridge) {
    const refreshed = await refreshSession()
    if (refreshed) {
      authBridge.onSession(refreshed)
      res = await fetch(url, {
        ...init,
        headers: buildHeaders(init, refreshed.token),
      })
    } else {
      authBridge.onExpired()
      throw new ApiError(401, 'Session expired. Please sign in again.')
    }
  }

  if (!res.ok) {
    throw new ApiError(res.status, await readErrorMessage(res))
  }
  if (res.status === 204) {
    return undefined as T
  }
  return (await res.json()) as T
}
