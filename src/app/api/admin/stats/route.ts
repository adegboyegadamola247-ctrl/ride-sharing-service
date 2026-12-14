import { NextResponse } from 'next/server'
import { requireAdmin } from '@/lib/adminAuth'
import { createAdminClient } from '@/lib/supabase/admin'

export async function GET() {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const admin = createAdminClient()
  const [users, drivers, rides, ridesActive, carpools, bookings] = await Promise.all([
    admin.from('profiles').select('id', { count: 'exact', head: true }),
    admin.from('profiles').select('id', { count: 'exact', head: true }).eq('is_driver', true),
    admin.from('rides').select('id', { count: 'exact', head: true }),
    admin.from('rides').select('id', { count: 'exact', head: true }).in('status', ['requested', 'accepted', 'driver_arrived', 'in_progress']),
    admin.from('carpools').select('id', { count: 'exact', head: true }),
    admin.from('carpool_bookings').select('id', { count: 'exact', head: true }),
  ])

  return NextResponse.json({
    users: users.count || 0,
    drivers: drivers.count || 0,
    rides: rides.count || 0,
    activeRides: ridesActive.count || 0,
    carpools: carpools.count || 0,
    bookings: bookings.count || 0,
  })
}
