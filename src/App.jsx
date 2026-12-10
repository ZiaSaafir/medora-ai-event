import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import HomePage from './pages/public/HomePage.jsx'

function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-semibold tracking-wide text-teal-700">404</p>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">
        Page not found
      </h1>
      <Link
        className="mt-6 rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
        to="/"
      >
        Return to home
      </Link>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<HomePage />} path="/" />
        <Route element={<NotFoundPage />} path="*" />
      </Routes>
    </BrowserRouter>
  )
}

export default App
