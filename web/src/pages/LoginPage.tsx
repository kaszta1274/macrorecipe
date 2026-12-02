import { useState, type SubmitEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { ApiError, login } from '../api/client'
import { BrandLogo } from '../components/BrandLogo'
import { useAuth } from '../context/useAuth'

interface LoginLocationState {
  from?: string
  notice?: string
}

export function LoginPage() {
  const { authNotice, setSession } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const state = (location.state as LoginLocationState | null) ?? null
  const notice = state?.notice ?? authNotice

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const session = await login(email, password)
      setSession(session)
      navigate(state?.from ?? '/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message)
      } else {
        setError('Could not reach the server. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-6">
          <h1 className="inline-flex justify-center">
            <BrandLogo size="lg" />
          </h1>
          <p className="text-base-content/70 mt-2">Sign in to your account</p>
        </div>

        <h2 className="text-base font-semibold mb-2 px-1">Login</h2>

        <form
          onSubmit={handleSubmit}
          className="fieldset bg-base-100 border-base-300 rounded-box border p-6 shadow-sm"
        >
          {notice && !error && (
            <div role="status" className="alert alert-success alert-soft text-sm mb-2">
              <span>{notice}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="alert alert-error alert-soft text-sm mb-2">
              <span>{error}</span>
            </div>
          )}

          <label className="label" htmlFor="login-email">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            className="input w-full"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="label mt-2" htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="input w-full"
            placeholder="Password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            type="submit"
            className="btn btn-primary w-full mt-4"
            disabled={submitting}
          >
            {submitting && <span className="loading loading-spinner loading-sm" />}
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-sm text-base-content/70 mt-4">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="link link-primary font-medium">
            Create one
          </Link>
        </p>
      </div>
    </main>
  )
}
