import { useEffect, useState } from 'react'
import { Eye, EyeOff, UserPlus } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Button,
  Input,
  SupabaseSetupNotice,
} from '../../components/common/index.js'
import AuthLayout from '../../layouts/AuthLayout.jsx'
import useAuth from '../../hooks/useAuth.js'
import { registerWithEmail } from '../../services/authService.js'
import { getAccountDestination } from '../../utils/accountRoutes.js'
import {
  validateEmail,
  validateFullName,
  validatePassword,
} from '../../utils/authValidation.js'

function RegisterPage() {
  const {
    account,
    authError,
    configured,
    loading,
    refreshAccount,
    user,
  } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [accountType, setAccountType] = useState('patient')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [confirmationSent, setConfirmationSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && account && user) {
      navigate(getAccountDestination(account), { replace: true })
    }
  }, [account, loading, navigate, user])

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')
    setConfirmationSent(false)

    const errors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword:
        confirmPassword !== password ? 'Passwords do not match.' : '',
    }
    setFieldErrors(errors)
    if (Object.values(errors).some(Boolean)) return

    setSubmitting(true)
    try {
      const result = await registerWithEmail({
        accountType,
        email,
        fullName,
        password,
      })

      if (!result.session) {
        setConfirmationSent(true)
        return
      }

      const currentAccount = await refreshAccount()
      if (!currentAccount) {
        setFormError(
          'Your account was created, but its profile could not be loaded. Check the Supabase migration and try signing in again.',
        )
        return
      }

      navigate(getAccountDestination(currentAccount), { replace: true })
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'We could not create your account. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      description="Create an account to begin organizing your health information."
      title="Create your account"
    >
      {!configured ? (
        <SupabaseSetupNotice detail={authError} />
      ) : (
        <>
          {confirmationSent && (
            <p
              className="mb-5 rounded-control border border-success-800/20 bg-success-50 px-4 py-3 text-sm leading-6 text-success-800"
              role="status"
            >
              Your account was created. Check your email to confirm your
              address, then sign in.
              {accountType === 'doctor' &&
                ' Your doctor-access request remains pending until verification is completed.'}
            </p>
          )}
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
              autoComplete="name"
              disabled={loading || submitting}
              error={fieldErrors.fullName}
              label="Full name"
              maxLength={100}
              name="fullName"
              onChange={(event) => setFullName(event.target.value)}
              required
              value={fullName}
            />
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
                autoComplete="new-password"
                className="pr-12"
                disabled={loading || submitting}
                error={fieldErrors.password}
                hint="Use at least 8 characters."
                label="Password"
                maxLength={72}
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
            <div className="relative">
              <Input
                autoComplete="new-password"
                className="pr-12"
                disabled={loading || submitting}
                error={fieldErrors.confirmPassword}
                label="Confirm password"
                maxLength={72}
                name="confirmPassword"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
              />
              <Button
                aria-label={
                  showConfirmPassword ? 'Hide password' : 'Show password'
                }
                className="absolute right-1 top-[1.875rem]"
                onClick={() =>
                  setShowConfirmPassword((visible) => !visible)
                }
                size="icon"
                variant="ghost"
              >
                {showConfirmPassword ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </Button>
            </div>

            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-foreground">
                I am creating an account as
              </legend>
              <label className="flex cursor-pointer items-start gap-3 rounded-control border border-border p-3.5 transition-colors hover:bg-page">
                <input
                  checked={accountType === 'patient'}
                  className="mt-1 size-4 accent-accent-700"
                  disabled={loading || submitting}
                  name="accountType"
                  onChange={() => setAccountType('patient')}
                  type="radio"
                  value="patient"
                />
                <span>
                  <span className="block text-sm font-medium text-brand-950">
                    Patient
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    Create a personal account.
                  </span>
                </span>
              </label>
              <label className="flex cursor-pointer items-start gap-3 rounded-control border border-border p-3.5 transition-colors hover:bg-page">
                <input
                  checked={accountType === 'doctor'}
                  className="mt-1 size-4 accent-accent-700"
                  disabled={loading || submitting}
                  name="accountType"
                  onChange={() => setAccountType('doctor')}
                  type="radio"
                  value="doctor"
                />
                <span>
                  <span className="block text-sm font-medium text-brand-950">
                    Doctor
                  </span>
                  <span className="mt-0.5 block text-xs leading-5 text-muted">
                    Requests a separate verification review; this selection
                    does not grant doctor permissions.
                  </span>
                </span>
              </label>
            </fieldset>

            <Button
              className="w-full"
              disabled={loading || submitting}
              leftIcon={<UserPlus aria-hidden="true" size={17} />}
              loading={submitting}
              type="submit"
            >
              Create account
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            Already have an account?{' '}
            <Link
              className="font-semibold text-brand-700 underline-offset-4 hover:underline"
              to="/login"
            >
              Sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  )
}

export default RegisterPage
