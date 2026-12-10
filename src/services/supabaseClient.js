import { createClient } from '@supabase/supabase-js'
import {
  getSupabaseConfig,
  isSupabaseConfigured,
} from './supabaseConfig.js'

let supabaseClient

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local.',
    )
  }

  if (!supabaseClient) {
    const { publishableKey, url } = getSupabaseConfig()
    supabaseClient = createClient(url, publishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
    })
  }

  return supabaseClient
}
