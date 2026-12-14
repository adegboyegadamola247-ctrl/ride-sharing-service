import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  const admin = createAdminClient()
  const { count } = await admin.from('profiles').select('id', { count: 'exact', head: true }).eq('is_admin', true)
  return NextResponse.json({ hasAdmin: (count || 0) > 0, adminCount: count || 0 })
}

export async function POST() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const admin = createAdminClient()
  const { count } = await admin.from('profiles').select('id', { count: 'exact', head: true }).eq('is_admin', true)

  // Only allow bootstrap when there are no admins yet
  if ((count || 0) > 0) {
    return NextResponse.json({ error: 'Admin already exists. Ask an existing admin to grant access.' }, { status: 403 })
  }

  const { data, error } = await admin.from('profiles').update({ is_admin: true }).eq('id', user.id).select('id, full_name, is_admin').single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true, user: data })
}
