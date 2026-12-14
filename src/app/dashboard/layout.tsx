import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { DashboardShell } from '@/components/DashboardShell'
import type { Profile } from '@/types'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Fetch or create profile
  let { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    // Create profile if trigger didn't run
    const fullName = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User'
    const phone = user.user_metadata?.phone || ''
    const role = user.user_metadata?.role || 'rider'
    const { data: newProfile } = await supabase
      .from('profiles')
      .upsert({
        id: user.id,
        full_name: fullName,
        phone,
        is_driver: role === 'driver',
        is_rider: true,
      }, { onConflict: 'id' })
      .select()
      .single()
    profile = newProfile
    if (role === 'driver') {
      await supabase.from('driver_profiles').upsert({ user_id: user.id }, { onConflict: 'user_id' })
    }
  }

  return (
    <DashboardShell profile={profile as Profile | null} email={user.email || ''}>
      {children}
    </DashboardShell>
  )
}
