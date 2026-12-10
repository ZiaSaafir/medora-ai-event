import { getSupabaseClient } from './supabaseClient.js'

const accountTypes = new Set(['patient', 'doctor'])

export async function registerWithEmail({
  accountType,
  email,
  fullName,
  password,
}) {
  if (!accountTypes.has(accountType)) {
    throw new Error('Choose a valid account type.')
  }

  const { data, error } = await getSupabaseClient().auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName.trim(),
        requested_account_type: accountType,
      },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })

  if (error) throw error
  if (!data.user) throw new Error('Supabase did not return a registered user.')

  return data
}

export async function signInWithEmail({ email, password }) {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  })

  if (error) throw error
  if (!data.user) throw new Error('Supabase did not return an authenticated user.')

  return data
}

export async function signOut() {
  const { error } = await getSupabaseClient().auth.signOut()
  if (error) throw error
}

export async function getCurrentAccount() {
  const client = getSupabaseClient()
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser()

  if (userError) throw userError
  if (!user) {
    throw new Error('Your session could not be verified. Please sign in again.')
  }

  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('id, full_name, role, doctor_verified_at')
    .eq('id', user.id)
    .maybeSingle()

  if (profileError) throw profileError
  if (!profile) {
    throw new Error(
      'Your account profile is not ready. Apply the Supabase database migration and try again.',
    )
  }
  if (profile.role === 'doctor' && !profile.doctor_verified_at) {
    throw new Error(
      'This doctor account is missing verification. Contact a project administrator.',
    )
  }

  const { data: doctorRequest, error: requestError } = await client
    .from('doctor_access_requests')
    .select('status')
    .eq('user_id', user.id)
    .maybeSingle()

  if (requestError) throw requestError

  return { doctorRequest, profile, user }
}
