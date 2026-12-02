import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { configureAuthBridge, logout, refreshSession } from '../api/client'
import type { LoginResponse, User } from '../api/types'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<LoginResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [authNotice, setAuthNotice] = useState<string | null>(null)
  const tokenRef = useRef<string | null>(null)

  const setSession = useCallback((next: LoginResponse) => {
    tokenRef.current = next.token
    setSessionState(next)
    setAuthNotice(null)
  }, [])

  const updateUser = useCallback((user: User) => {
    setSessionState((prev) => (prev ? { ...prev, ...user } : null))
  }, [])

  const clearSession = useCallback((notice?: string) => {
    tokenRef.current = null
    setSessionState(null)
    setAuthNotice(notice ?? null)
  }, [])

  const signOut = useCallback(async () => {
    try {
      await logout()
    } finally {
      clearSession()
    }
  }, [clearSession])

  useEffect(() => {
    configureAuthBridge({
      getToken: () => tokenRef.current,
      onSession: setSession,
      onExpired: clearSession,
    })
    return () => configureAuthBridge(null)
  }, [setSession, clearSession])

  useEffect(() => {
    let active = true
    refreshSession()
      .then((restored) => {
        if (!active) return
        if (restored) {
          setSession(restored)
        } else {
          clearSession()
        }
      })
      .catch(() => {
        if (active) clearSession()
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [setSession, clearSession])

  return (
    <AuthContext
      value={{
        user: session,
        token: session?.token ?? null,
        loading,
        authNotice,
        setSession,
        updateUser,
        clearSession,
        signOut,
      }}
    >
      {children}
    </AuthContext>
  )
}
