import { useEffect, useState } from 'react'
import { logout, refreshSession, type LoginResponse } from './api/client'
import { BrandLogo } from './components/BrandLogo'
import { LoginPage } from './pages/LoginPage'

export default function App() {
  const [session, setSession] = useState<LoginResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    let active = true
    refreshSession()
      .then((restored) => {
        if (active) setSession(restored)
      })
      .catch(() => {
        if (active) setSession(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      setSession(null)
      setLoggingOut(false)
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-base-200 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
      </main>
    )
  }

  if (!session) {
    return <LoginPage onLogin={setSession} />
  }

  return (
    <div className="min-h-screen bg-base-200">
      <header className="navbar bg-base-100 border-b border-base-300 px-4">
        <div className="flex-1">
          <BrandLogo />
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-base-content/70">{session.username}</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? 'Signing out...' : 'Logout'}
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto p-6">
        <div className="card bg-base-100 border border-base-300 shadow-sm">
          <div className="card-body">
            <h2 className="card-title">Welcome, {session.username}</h2>
            <p className="text-base-content/70">
              Signed in as <span className="font-medium">{session.email}</span> ({session.role}).
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
