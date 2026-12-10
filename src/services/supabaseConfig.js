const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export function getSupabaseConfig() {
  return { publishableKey, url }
}

export function isSupabaseConfigured() {
  return Boolean(url && publishableKey)
}
