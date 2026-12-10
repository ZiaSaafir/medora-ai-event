import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext.jsx'
import ProtectedRoute from './components/common/ProtectedRoute.jsx'
import DoctorHomePage from './pages/doctor/DoctorHomePage.jsx'
import DoctorPendingPage from './pages/doctor/DoctorPendingPage.jsx'
import HomePage from './pages/public/HomePage.jsx'
import PatientHomePage from './pages/patient/PatientHomePage.jsx'

const LoginPage = lazy(() => import('./pages/auth/LoginPage.jsx'))
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage.jsx'))

function RouteLoading() {
  return (
    <main
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-page px-5 text-sm text-muted"
    >
      Loading…
    </main>
  )
}

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold tracking-wide text-accent-700">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
        Page not found
      </h1>
      <Link
        className="mt-6 rounded-control bg-brand-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-brand-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
        to="/"
      >
        Return to home
      </Link>
    </main>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route element={<HomePage />} path="/" />
            <Route element={<LoginPage />} path="/login" />
            <Route element={<RegisterPage />} path="/register" />
            <Route
              element={
                <ProtectedRoute requiredRole="patient">
                  <PatientHomePage />
                </ProtectedRoute>
              }
              path="/patient"
            />
            <Route
              element={
                <ProtectedRoute requiredRole="doctor">
                  <DoctorHomePage />
                </ProtectedRoute>
              }
              path="/doctor"
            />
            <Route
              element={
                <ProtectedRoute doctorPendingOnly>
                  <DoctorPendingPage />
                </ProtectedRoute>
              }
              path="/doctor/pending"
            />
            <Route element={<NotFoundPage />} path="*" />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
