import { createClient } from '@supabase/supabase-js'

// Vite exposes env vars that start with VITE_ via import.meta.env (see .env.example).
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && key)

// createClient throws if the URL is missing, so only create it when configured.
// That way tests (and a fresh checkout) can still import this file.
export const supabase = isSupabaseConfigured ? createClient(url, key) : null

// Use this instead of `supabase` directly: it gives a clear error when .env.local is missing.
export function db() {
  if (!supabase) throw new Error('Supabase is not configured. Copy .env.example to .env.local and add your keys.')
  return supabase
}
