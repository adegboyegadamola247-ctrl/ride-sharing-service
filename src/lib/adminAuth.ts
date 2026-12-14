import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function requireAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false as const, status: 401, error: 'Unauthorized' }

  const admin = createAdminClient()
  const { data: profile } = await admin
    .from('profiles')
    .select('id, is_admin, full_name')
    .eq('id', user.id)
    .single()

  if (!profile?.is_admin) {
    return { ok: false as const, status: 403, error: 'Forbidden' }
  }

  return { ok: true as const, user, profile }
}
