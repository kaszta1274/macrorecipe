import { useState, type SubmitEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { ApiError, register } from '../api/client'
import { BrandLogo } from '../components/BrandLogo'

export function RegisterPage() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await register(email, username, password)
      navigate('/login', {
        replace: true,
        state: { notice: 'Account created! Sign in to continue.' },
      })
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
          <p className="text-base-content/70 mt-2">Create your account</p>
        </div>

        <h2 className="text-base font-semibold mb-2 px-1">Register</h2>

        <form
          onSubmit={handleSubmit}
          className="fieldset bg-base-100 border-base-300 rounded-box border p-6 shadow-sm"
        >
          {error && (
            <div role="alert" className="alert alert-error alert-soft text-sm mb-2">
              <span>{error}</span>
            </div>
          )}

          <label className="label" htmlFor="register-email">
            Email
          </label>
          <input
            id="register-email"
            type="email"
            className="input w-full"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label className="label mt-2" htmlFor="register-username">
            Username
          </label>
          <input
            id="register-username"
            type="text"
            className="input w-full"
            placeholder="chef123"
            autoComplete="username"
            minLength={3}
            maxLength={30}
            pattern="[A-Za-z0-9]+"
            title="3 to 30 letters or numbers"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <label className="label mt-2" htmlFor="register-password">
            Password
          </label>
          <input
            id="register-password"
            type="password"
            className="input w-full"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label className="label mt-2" htmlFor="register-confirm-password">
            Confirm password
          </label>
          <input
            id="register-confirm-password"
            type="password"
            className="input w-full"
            placeholder="Repeat password"
            autoComplete="new-password"
            minLength={8}
            maxLength={128}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button
            type="submit"
            className="btn btn-primary w-full mt-4"
            disabled={submitting}
          >
            {submitting && <span className="loading loading-spinner loading-sm" />}
            {submitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="text-center text-sm text-base-content/70 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="link link-primary font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  )
}
