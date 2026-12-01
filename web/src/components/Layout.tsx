import { useState } from 'react'
import {
  Compass,
  LogOut,
  Menu,
  PlusCircle,
  Rss,
  Settings,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { mediaUrl } from '../api/client'
import { useAuth } from '../context/useAuth'
import { BrandLogo } from './BrandLogo'

function navLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'menu-active' : undefined
}

function closeDropdown() {
  ;(document.activeElement as HTMLElement | null)?.blur()
}

export function Layout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [signingOut, setSigningOut] = useState(false)

  if (!user) return null

  const avatarSrc = mediaUrl(user.avatar_url)
  const initial = user.username.slice(0, 1).toUpperCase()

  async function handleLogout() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  const navItems = (
    <>
      <li>
        <NavLink to="/" end className={navLinkClass}>
          <Compass className="size-4" />
          Explore
        </NavLink>
      </li>
      <li>
        <NavLink to="/feed" className={navLinkClass}>
          <Rss className="size-4" />
          Feed
        </NavLink>
      </li>
      <li>
        <NavLink to="/recipes/new" className={navLinkClass}>
          <PlusCircle className="size-4" />
          New Recipe
        </NavLink>
      </li>
      {user.role === 'admin' && (
        <li>
          <NavLink to="/admin/ingredients" className={navLinkClass}>
            <ShieldCheck className="size-4" />
            Ingredients
          </NavLink>
        </li>
      )}
    </>
  )

  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <header className="navbar bg-base-100 border-b border-base-300 sticky top-0 z-20 px-4">
        <div className="navbar-start gap-2">
          <div className="dropdown lg:hidden">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-square" aria-label="Menu">
              <Menu className="size-5" />
            </div>
            <ul
              tabIndex={0}
              onClick={closeDropdown}
              className="menu menu-sm dropdown-content bg-base-100 rounded-box z-30 mt-3 w-52 p-2 shadow-md border border-base-300"
            >
              {navItems}
            </ul>
          </div>
          <Link to="/" className="btn btn-ghost px-2">
            <BrandLogo />
          </Link>
        </div>

        <nav className="navbar-center hidden lg:flex" aria-label="Primary">
          <ul className="menu menu-horizontal gap-1 px-1">{navItems}</ul>
        </nav>

        <div className="navbar-end">
          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              className="btn btn-ghost gap-2 px-2"
              aria-label="Account menu"
            >
              {avatarSrc ? (
                <div className="avatar">
                  <div className="w-8 rounded-full">
                    <img src={avatarSrc} alt={user.username} />
                  </div>
                </div>
              ) : (
                <div className="avatar avatar-placeholder">
                  <div className="bg-neutral text-neutral-content w-8 rounded-full text-xs font-semibold">
                    <span>{initial}</span>
                  </div>
                </div>
              )}
              <span className="hidden sm:inline text-sm font-medium">{user.username}</span>
            </div>
            <ul
              tabIndex={0}
              onClick={closeDropdown}
              className="menu menu-sm dropdown-content bg-base-100 rounded-box z-30 mt-3 w-52 p-2 shadow-md border border-base-300"
            >
              <li className="menu-title px-3 py-1">
                <span className="truncate text-xs">{user.email}</span>
              </li>
              <li>
                <Link to={`/users/${user.id}`}>
                  <UserIcon className="size-4" />
                  My Profile
                </Link>
              </li>
              <li>
                <Link to="/settings">
                  <Settings className="size-4" />
                  Settings
                </Link>
              </li>
              <li>
                <button type="button" onClick={handleLogout} disabled={signingOut}>
                  <LogOut className="size-4" />
                  {signingOut ? 'Signing out...' : 'Logout'}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
