import { createContext, useCallback, useEffect, useMemo, useState } from 'react'
import { isSupabaseConfigured } from '../services/supabaseConfig.js'

const AuthContext = createContext(null)

function getErrorMessage(error) {
  return error instanceof Error
    ? error.message
    : 'Authentication could not be completed. Please try again.'
}

export function AuthProvider({ children }) {
  const configured = isSupabaseConfigured()
  const [session, setSession] = useState(null)
  const [sessionReady, setSessionReady] = useState(!configured)
  const [account, setAccount] = useState(null)
  const [authError, setAuthError] = useState('')
  const [clientError, setClientError] = useState('')

  useEffect(() => {
    if (!configured) return undefined

    let active = true
    let subscription

    import('../services/supabaseClient.js')
      .then(({ getSupabaseClient }) => {
        if (!active) return null

        let client
        try {
          client = getSupabaseClient()
        } catch (error) {
          setClientError(getErrorMessage(error))
          throw error
        }

        const listener = client.auth.onAuthStateChange(
          (_event, nextSession) => {
            if (!active) return
            setSession(nextSession)
            setSessionReady(true)
            setAuthError('')
            if (!nextSession) setAccount(null)
          },
        )
        subscription = listener.data.subscription

        return client.auth.getSession()
      })
      .then((result) => {
        if (!active || !result) return
        if (result.error) throw result.error
        setSession(result.data.session)
        setSessionReady(true)
      })
      .catch((error) => {
        if (!active) return
        setAuthError(getErrorMessage(error))
        setSessionReady(true)
      })

    return () => {
      active = false
      subscription?.unsubscribe()
    }
  }, [configured])

  useEffect(() => {
    if (!session) return undefined

    let active = true

    import('../services/authService.js')
      .then(({ getCurrentAccount }) => getCurrentAccount())
      .then((nextAccount) => {
        if (active) setAccount(nextAccount)
      })
      .catch((error) => {
        if (active) setAuthError(getErrorMessage(error))
      })

    return () => {
      active = false
    }
  }, [session])

  const refreshAccount = useCallback(async () => {
    try {
      const { getCurrentAccount } = await import('../services/authService.js')
      const nextAccount = await getCurrentAccount()
      setAccount(nextAccount)
      setAuthError('')
      return nextAccount
    } catch (error) {
      setAuthError(getErrorMessage(error))
      return null
    }
  }, [])

  const signOutUser = useCallback(async () => {
    const { signOut } = await import('../services/authService.js')
    await signOut()
  }, [])

  const loading =
    !sessionReady ||
    (Boolean(session) &&
      account?.user.id !== session.user.id &&
      !authError)
  const activeAccount =
    session && account?.user?.id === session.user.id ? account : null

  const value = useMemo(
    () => ({
      account: activeAccount,
      authError: authError || clientError,
      configured: configured && !clientError,
      loading,
      refreshAccount,
      signOut: signOutUser,
      user: activeAccount?.user ?? null,
    }),
    [
      activeAccount,
      authError,
      clientError,
      configured,
      loading,
      refreshAccount,
      signOutUser,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthContext
