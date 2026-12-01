import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router'
import { Layout } from './components/Layout'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { ExplorePage } from './pages/ExplorePage'
import { FeedPage } from './pages/FeedPage'
import { LoginPage } from './pages/LoginPage'
import { RecipeDetailPage } from './pages/RecipeDetailPage'
import { RegisterPage } from './pages/RegisterPage'

function FullPageSpinner() {
  return (
    <main className="min-h-screen bg-base-200 flex items-center justify-center">
      <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
    </main>
  )
}

function PublicOnlyRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'

  if (loading) return <FullPageSpinner />
  if (user) return <Navigate to={from} replace />
  return <Outlet />
}

function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <FullPageSpinner />
  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}

function AdminRoute() {
  const { user } = useAuth()
  if (user?.role !== 'admin') {
    return <Navigate to="/" replace />
  }
  return <Outlet />
}

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <div className="card bg-base-100 border border-base-300 shadow-sm">
      <div className="card-body">
        <h1 className="card-title text-2xl">{title}</h1>
        <p className="text-base-content/70">{description}</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicOnlyRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route index element={<ExplorePage />} />
              <Route path="/feed" element={<FeedPage />} />
              <Route path="/recipes/:id" element={<RecipeDetailPage />} />
              <Route
                path="/recipes/new"
                element={
                  <PlaceholderPage
                    title="New Recipe"
                    description="The recipe builder with live macro preview is coming in Phase 3."
                  />
                }
              />
              <Route
                path="/recipes/:id/edit"
                element={
                  <PlaceholderPage
                    title="Edit Recipe"
                    description="The recipe editor is coming in Phase 3."
                  />
                }
              />
              <Route
                path="/users/:id"
                element={
                  <PlaceholderPage
                    title="User Profile"
                    description="User profiles, recipes, likes, and follow lists are coming in Phase 4."
                  />
                }
              />
              <Route
                path="/settings"
                element={
                  <PlaceholderPage
                    title="Account Settings"
                    description="Avatar upload, username/password update, and account deletion are coming in Phase 4."
                  />
                }
              />

              <Route element={<AdminRoute />}>
                <Route
                  path="/admin/ingredients"
                  element={
                    <PlaceholderPage
                      title="Admin Ingredients"
                      description="Admin ingredient management is coming in Phase 5."
                    />
                  }
                />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
