/**
 * When `supabase start` is running locally without `.env.local`, use the default
 * API URL and legacy demo anon JWT (still emitted as ANON_KEY in `supabase status -o env`).
 * For `sb_publishable_…` keys per machine, run: `npm run env:sync-supabase`
 */
const LOCAL_SUPABASE_URL = 'http://127.0.0.1:54321'
const LOCAL_SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOeoJeXxjNni43kdQwgnWNReilDMblYTn_I0'

const viteUrl = String(import.meta.env.VITE_SUPABASE_URL || '').trim()
const viteAnon = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim()

export const supabaseUrl =
  viteUrl || (import.meta.env.DEV ? LOCAL_SUPABASE_URL : '')
export const supabaseAnonKey =
  viteAnon || (import.meta.env.DEV ? LOCAL_SUPABASE_ANON_KEY : '')
export const apiBase =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') || ''
