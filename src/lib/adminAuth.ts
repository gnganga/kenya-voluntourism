import { redirect } from 'react-router-dom'
import { getSupabaseBrowser } from './supabase'

export async function requireAdminLoader(): Promise<null> {
  const sb = getSupabaseBrowser()
  if (!sb) throw redirect('/admin/login')

  const {
    data: { session },
  } = await sb.auth.getSession()
  if (!session) throw redirect('/admin/login')

  const { data: profile, error } = await sb
    .from('profiles')
    .select('is_admin')
    .eq('id', session.user.id)
    .maybeSingle()

  if (error || !profile?.is_admin) throw redirect('/admin/login')
  return null
}
