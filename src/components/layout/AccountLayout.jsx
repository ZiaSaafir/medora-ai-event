import { useState } from 'react'
import { LogOut, ShieldPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button } from '../common/index.js'
import useAuth from '../../hooks/useAuth.js'

function AccountLayout({ children, pageLabel, title }) {
  const { account, signOut, user } = useAuth()
  const [logoutError, setLogoutError] = useState('')
  const navigate = useNavigate()

  async function handleSignOut() {
    setLogoutError('')
    try {
      await signOut()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'We could not sign you out. Please try again.',
      )
    }
  }

  return (
    <div className="min-h-screen bg-page">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
          <Link
            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
            to="/"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-brand-800 text-white">
              <ShieldPlus aria-hidden="true" size={20} />
            </span>
            <span className="text-base font-semibold tracking-tight text-brand-950">
              Medora <span className="text-accent-700">AI</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-56 truncate text-sm font-medium text-brand-950">
                {account?.profile.full_name || user?.email}
              </p>
              <p className="text-xs capitalize text-subtle">
                {account?.profile.role} account
              </p>
            </div>
            <Button
              leftIcon={<LogOut aria-hidden="true" size={16} />}
              onClick={handleSignOut}
              size="sm"
              variant="outline"
            >
              <span className="hidden sm:inline">Sign out</span>
              <span className="sm:hidden">Log out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-7">
          <Badge className="capitalize" variant="info">
            {pageLabel}
          </Badge>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-brand-950">
            {title}
          </h1>
        </div>
        {logoutError && (
          <p
            className="mb-5 rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm text-danger-700"
            role="alert"
          >
            {logoutError}
          </p>
        )}
        {children}
      </main>
    </div>
  )
}

export default AccountLayout
