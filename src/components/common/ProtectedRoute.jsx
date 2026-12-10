import { LoaderCircle } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import Button from './Button.jsx'
import useAuth from '../../hooks/useAuth.js'

function AuthStatus({ title, children, action }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-5 py-12">
      <section
        aria-labelledby="auth-status-title"
        className="w-full max-w-lg rounded-card border border-border bg-surface p-6 text-center shadow-card sm:p-8"
      >
        <h1
          className="text-xl font-semibold tracking-tight text-brand-950"
          id="auth-status-title"
        >
          {title}
        </h1>
        <div className="mt-3 text-sm leading-6 text-muted">{children}</div>
        {action && <div className="mt-6">{action}</div>}
      </section>
    </main>
  )
}

function ProtectedRoute({
  children,
  requiredRole,
  doctorPendingOnly = false,
}) {
  const {
    account,
    authError,
    configured,
    loading,
    refreshAccount,
    user,
  } = useAuth()
  const location = useLocation()

  if (!configured) {
    return (
      <AuthStatus title="Authentication is not configured">
        Set <code>VITE_SUPABASE_URL</code> and{' '}
        <code>VITE_SUPABASE_PUBLISHABLE_KEY</code> in <code>.env.local</code>,
        apply the database migration, and restart the app. {authError}
      </AuthStatus>
    )
  }

  if (loading) {
    return (
      <AuthStatus title="Checking your account">
        <LoaderCircle
          aria-label="Loading account"
          className="mx-auto animate-spin text-accent-700"
          size={24}
        />
      </AuthStatus>
    )
  }

  if (authError) {
    return (
      <AuthStatus
        action={
          <Button onClick={() => void refreshAccount()}>
            Try again
          </Button>
        }
        title="We couldn't verify your account"
      >
        {authError}
      </AuthStatus>
    )
  }

  if (!user || !account?.profile) {
    return (
      <Navigate
        replace
        state={{ from: location.pathname }}
        to="/login"
      />
    )
  }

  const role = account.profile.role
  const isPendingDoctor =
    role !== 'doctor' && account.doctorRequest?.status === 'pending'

  if (doctorPendingOnly) {
    if (role === 'doctor') return <Navigate replace to="/doctor" />
    if (!isPendingDoctor) return <Navigate replace to="/patient" />
    return children
  }

  if (isPendingDoctor && role !== requiredRole) {
    return <Navigate replace to="/doctor/pending" />
  }

  if (role !== requiredRole) {
    return (
      <Navigate
        replace
        to={role === 'doctor' ? '/doctor' : '/patient'}
      />
    )
  }

  return children
}

export default ProtectedRoute
