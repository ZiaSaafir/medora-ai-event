import { useState } from 'react'
import { LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from '../common/Button.jsx'
import PatientSidebar from '../dashboard/PatientSidebar.jsx'
import useAuth from '../../hooks/useAuth.js'

function getInitials(name) {
  return (
    name
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase() || 'P'
  )
}

function PatientDashboardLayout({ activeSection, children, onNavigate }) {
  const { account, signOut, user } = useAuth()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const [signingOut, setSigningOut] = useState(false)
  const navigate = useNavigate()
  const displayName =
    account?.profile?.full_name?.trim() || user?.email || 'Patient'

  function handleNavigate(sectionId) {
    onNavigate?.(sectionId)
    setMobileMenuOpen(false)
  }

  async function handleSignOut() {
    setLogoutError('')
    setSigningOut(true)
    try {
      await signOut()
      navigate('/', { replace: true })
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : 'We could not sign you out. Please try again.',
      )
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <div className="min-h-screen bg-page">
      <a
        className="sr-only rounded-control bg-surface px-4 py-2 text-sm font-medium text-brand-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
        href="#main-content"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border bg-surface px-5 py-6 lg:block">
        <PatientSidebar
          activeSection={activeSection}
          onNavigate={onNavigate}
        />
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-border bg-surface/95 backdrop-blur">
          <div className="mx-auto flex min-h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-9">
            <div className="flex min-w-0 items-center gap-3">
              <Button
                aria-controls="patient-mobile-navigation"
                aria-expanded={mobileMenuOpen}
                aria-label={
                  mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
                }
                className="lg:hidden"
                onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
                size="icon"
                variant="ghost"
              >
                {mobileMenuOpen ? (
                  <X aria-hidden="true" size={20} />
                ) : (
                  <Menu aria-hidden="true" size={20} />
                )}
              </Button>
              <div className="flex min-w-0 items-center gap-2.5 lg:hidden">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-800 text-white">
                  <ShieldCheck aria-hidden="true" size={18} />
                </span>
                <span className="truncate text-sm font-semibold tracking-tight text-brand-950">
                  Medora <span className="text-accent-700">AI</span>
                </span>
              </div>
              <p className="hidden text-sm font-medium text-muted lg:block">
                Patient dashboard
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
              <div className="hidden min-w-0 items-center gap-3 sm:flex">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-50 text-xs font-semibold text-accent-800"
                >
                  {getInitials(displayName)}
                </span>
                <div className="min-w-0">
                  <p className="max-w-52 truncate text-sm font-medium text-brand-950">
                    {displayName}
                  </p>
                  <p className="text-xs text-subtle">Patient account</p>
                </div>
              </div>
              <Button
                leftIcon={<LogOut aria-hidden="true" size={16} />}
                loading={signingOut}
                onClick={handleSignOut}
                size="sm"
                variant="outline"
              >
                <span className="hidden sm:inline">Sign out</span>
                <span className="sm:hidden">Log out</span>
              </Button>
            </div>
          </div>

          <div
            className="border-t border-border bg-surface px-4 py-5 sm:px-7 lg:hidden"
            hidden={!mobileMenuOpen}
            id="patient-mobile-navigation"
          >
            <PatientSidebar
              activeSection={activeSection}
              onNavigate={handleNavigate}
            />
          </div>
        </header>

        <main
          className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 lg:px-9"
          id="main-content"
          tabIndex="-1"
        >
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
    </div>
  )
}

export default PatientDashboardLayout
