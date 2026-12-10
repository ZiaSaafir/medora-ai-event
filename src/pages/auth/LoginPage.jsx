import { useEffect, useState } from 'react'
import { Eye, EyeOff, LogIn } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  Input,
  SupabaseSetupNotice,
} from '../../components/common/index.js'
import AuthLayout from '../../layouts/AuthLayout.jsx'
import useAuth from '../../hooks/useAuth.js'
import { signInWithEmail } from '../../services/authService.js'
import {
  validateEmail,
  validatePassword,
} from '../../utils/authValidation.js'
import { getAccountDestination } from '../../utils/accountRoutes.js'

function LoginPage() {
  const { account, authError, configured, loading, refreshAccount, user } =
    useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && account && user) {
      navigate(getAccountDestination(account), { replace: true })
    }
  }, [account, loading, navigate, user])

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const errors = {
      email: validateEmail(email),
      password: validatePassword(password),
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    setSubmitting(true)
    try {
      await signInWithEmail({ email, password })
      const currentAccount = await refreshAccount()
      if (!currentAccount) {
        setFormError(
          'Sign-in succeeded, but your account permissions could not be loaded. Please try again or contact the project administrator.',
        )
        return
      }

      navigate(getAccountDestination(currentAccount), { replace: true })
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'We could not sign you in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      description="Sign in to your Medora AI account."
      title="Welcome back"
    >
      {!configured ? (
        <SupabaseSetupNotice detail={authError} />
      ) : (
        <>
          {authError && (
            <p
              className="mb-5 rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm text-danger-700"
              role="alert"
            >
              {authError}
            </p>
          )}
          {formError && (
            <p
              className="mb-5 rounded-control border border-danger-700/20 bg-danger-50 px-4 py-3 text-sm leading-6 text-danger-700"
              role="alert"
            >
              {formError}
            </p>
          )}
          <form className="space-y-5" noValidate onSubmit={handleSubmit}>
            <Input
              autoComplete="email"
              disabled={loading || submitting}
              error={fieldErrors.email}
              inputMode="email"
              label="Email"
              name="email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
            <div className="relative">
              <Input
                autoComplete="current-password"
                className="pr-12"
                disabled={loading || submitting}
                error={fieldErrors.password}
                label="Password"
                name="password"
                onChange={(event) => setPassword(event.target.value)}
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <Button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-1 top-[1.875rem]"
                onClick={() => setShowPassword((visible) => !visible)}
                size="icon"
                variant="ghost"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </Button>
            </div>
            <Button
              className="w-full"
              disabled={loading || submitting}
              leftIcon={<LogIn aria-hidden="true" size={17} />}
              loading={submitting}
              type="submit"
            >
              Sign in
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            New to Medora AI?{' '}
            <Link
              className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              to="/register"
            >
              Create an account
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  )
}

export default LoginPage
