'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { Logo } from '@/components/Logo'
import {
  LayoutDashboard, Users, Navigation, Car, CalendarCheck, ArrowLeft, RefreshCw,
  Shield, ShieldOff, Ban, CheckCircle2, XCircle, AlertTriangle
} from 'lucide-react'
import { formatNaira, formatDateTime, rideStatusLabel, rideStatusColor } from '@/lib/utils'

type Tab = 'overview' | 'users' | 'rides' | 'carpools' | 'bookings'

type Stats = {
  users: number
  drivers: number
  rides: number
  activeRides: number
  carpools: number
  bookings: number
}

type AdminUser = {
  id: string
  full_name: string | null
  phone: string | null
  is_driver: boolean
  is_rider: boolean
  is_admin: boolean
  rating: number
  created_at: string
}

type AdminRide = {
  id: string
  pickup_address: string
  dropoff_address: string
  status: string
  fare_estimate: number | null
  fare_final: number | null
  distance_km: number | null
  payment_method: string
  created_at: string
  rider?: { full_name: string | null; phone: string | null } | null
  driver?: { full_name: string | null; phone: string | null } | null
}

type AdminCarpool = {
  id: string
  origin_address: string
  destination_address: string
  departure_time: string
  available_seats: number
  total_seats: number
  price_per_seat: number
  status: string
  created_at: string
  driver?: { full_name: string | null; phone: string | null } | null
}

type AdminBooking = {
  id: string
  seats_booked: number
  total_price: number
  status: string
  created_at: string
  passenger?: { full_name: string | null; phone: string | null } | null
  carpool?: { origin_address: string; destination_address: string; departure_time: string } | null
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('overview')
  const [stats, setStats] = useState<Stats | null>(null)
  const [users, setUsers] = useState<AdminUser[]>([])
  const [rides, setRides] = useState<AdminRide[]>([])
  const [carpools, setCarpools] = useState<AdminCarpool[]>([])
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [forbidden, setForbidden] = useState(false)
  const [actionMsg, setActionMsg] = useState('')
  const [canBootstrap, setCanBootstrap] = useState(false)
  const [bootstrapping, setBootstrapping] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const statsRes = await fetch('/api/admin/stats', { cache: 'no-store' })
      if (statsRes.status === 401) {
        window.location.href = '/auth/login?next=/admin'
        return
      }
      if (statsRes.status === 403) {
        setForbidden(true)
        // Check if bootstrap is possible (no admins yet)
        try {
          const b = await fetch('/api/admin/bootstrap', { cache: 'no-store' })
          if (b.ok) {
            const bd = await b.json()
            setCanBootstrap(!bd.hasAdmin)
          }
        } catch {}
        setLoading(false)
        return
      }
      if (!statsRes.ok) throw new Error('Failed to load admin data')
      const statsData = await statsRes.json()
      setStats(statsData)

      const [usersRes, ridesRes, carpoolsRes, bookingsRes] = await Promise.all([
        fetch('/api/admin/users', { cache: 'no-store' }),
        fetch('/api/admin/rides', { cache: 'no-store' }),
        fetch('/api/admin/carpools', { cache: 'no-store' }),
        fetch('/api/admin/bookings', { cache: 'no-store' }),
      ])

      if (usersRes.ok) setUsers((await usersRes.json()).users || [])
      if (ridesRes.ok) setRides((await ridesRes.json()).rides || [])
      if (carpoolsRes.ok) setCarpools((await carpoolsRes.json()).carpools || [])
      if (bookingsRes.ok) setBookings((await bookingsRes.json()).bookings || [])
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const flash = (msg: string) => {
    setActionMsg(msg)
    setTimeout(() => setActionMsg(''), 2500)
  }

  const claimAdmin = async () => {
    setBootstrapping(true)
    try {
      const res = await fetch('/api/admin/bootstrap', { method: 'POST' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not claim admin access')
      } else {
        setForbidden(false)
        setCanBootstrap(false)
        await load()
      }
    } catch {
      setError('Could not claim admin access')
    } finally {
      setBootstrapping(false)
    }
  }

  const toggleAdmin = async (user: AdminUser) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id, is_admin: !user.is_admin }),
    })
    if (res.ok) { flash(`Admin access ${!user.is_admin ? 'granted' : 'revoked'}.`); load() }
    else flash('Action failed.')
  }

  const toggleDriver = async (user: AdminUser) => {
    const res = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id, is_driver: !user.is_driver }),
    })
    if (res.ok) { flash('User updated.'); load() }
    else flash('Action failed.')
  }

  const updateRideStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/rides', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) { flash('Ride updated.'); load() }
    else flash('Action failed.')
  }

  const updateCarpoolStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/carpools', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) { flash('Carpool updated.'); load() }
    else flash('Action failed.')
  }

  const updateBookingStatus = async (id: string, status: string) => {
    const res = await fetch('/api/admin/bookings', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    })
    if (res.ok) { flash('Booking updated.'); load() }
    else flash('Action failed.')
  }

  if (forbidden) {
    return (
      <div className="min-h-screen bg-[#F6F7F4] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-line/70 p-10 text-center shadow-soft">
          <div className="w-16 h-16 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-5">
            <AlertTriangle size={30} />
          </div>
          <h1 className="font-serif text-3xl text-ink mb-3">Access denied</h1>
          <p className="text-ink/65 mb-6">This page is for administrators only. If you should have access, ask an admin to grant your account admin permissions.</p>
          {canBootstrap ? (
            <div className="space-y-4 mb-6">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-800 text-left">
                <p className="font-semibold mb-1">First-time setup</p>
                <p>No admin exists yet. Since you&apos;re logged in, you can claim the first admin account now.</p>
              </div>
              <button onClick={claimAdmin} disabled={bootstrapping} className="btn-primary w-full justify-center">
                <Shield size={18} /> {bootstrapping ? 'Setting up...' : 'Claim admin access'}
              </button>
            </div>
          ) : (
            <div className="space-y-3 text-sm text-left bg-mist/60 rounded-2xl p-4 mb-6">
              <p className="font-medium text-ink">To get admin access (run in Supabase SQL Editor):</p>
              <code className="block text-xs bg-white border border-line rounded-lg p-3 text-ink/80 overflow-x-auto">
                update public.profiles set is_admin = true where id = (select id from auth.users where email = &apos;YOUR_EMAIL&apos;);
              </code>
            </div>
          )}
          <Link href="/dashboard" className="btn-primary inline-flex">
            <ArrowLeft size={18} /> Back to dashboard
          </Link>
        </div>
      </div>
    )
  }

  const tabs: { id: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'rides', label: 'Rides', icon: Navigation, count: rides.length },
    { id: 'carpools', label: 'Carpools', icon: Car, count: carpools.length },
    { id: 'bookings', label: 'Bookings', icon: CalendarCheck, count: bookings.length },
  ]

  return (
    <div className="min-h-screen bg-[#F6F7F4]">
      {/* Header */}
      <header className="bg-paper/90 backdrop-blur border-b border-line/60 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-[72px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo />
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-forest/10 text-forest px-3 py-1 text-xs font-semibold border border-forest/10">
              <Shield size={13} /> Admin
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={load} className="inline-flex items-center gap-2 text-sm font-medium text-ink/65 hover:text-forest px-3 py-2 rounded-lg hover:bg-mist transition-colors">
              <RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> <span className="hidden sm:inline">Refresh</span>
            </button>
            <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-forest hover:underline underline-offset-4">
              <ArrowLeft size={16} /> Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <div className="mb-8">
          <p className="text-sm font-semibold text-forest mb-1">Administration</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink">Admin panel</h1>
          <p className="mt-2 text-ink/60">Manage users, rides, carpools, and bookings across the Waka platform.</p>
        </div>

        {actionMsg && (
          <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{actionMsg}</div>
        )}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1 mb-6 border-b border-line/70">
          {tabs.map((t) => {
            const Icon = t.icon
            const active = tab === t.id
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 -mb-px whitespace-nowrap transition-colors ${active ? 'border-forest text-forest' : 'border-transparent text-ink/50 hover:text-ink'}`}>
                <Icon size={16} />
                {t.label}
                {typeof t.count === 'number' && <span className="text-xs bg-mist text-ink/60 px-2 py-0.5 rounded-full">{t.count}</span>}
              </button>
            )
          })}
        </div>

        {loading && !stats ? (
          <div className="py-20 text-center text-ink/50">Loading admin data...</div>
        ) : (
          <>
            {/* OVERVIEW */}
            {tab === 'overview' && stats && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                  {[
                    { label: 'Total users', value: stats.users, icon: Users, note: `${stats.drivers} drivers` },
                    { label: 'Total rides', value: stats.rides, icon: Navigation, note: `${stats.activeRides} active now` },
                    { label: 'Carpools', value: stats.carpools, icon: Car, note: 'Scheduled & past' },
                    { label: 'Bookings', value: stats.bookings, icon: CalendarCheck, note: 'Carpool seat bookings' },
                    { label: 'Active rides', value: stats.activeRides, icon: Navigation, note: 'Requested / in progress' },
                    { label: 'Drivers', value: stats.drivers, icon: Car, note: 'Users with driver role' },
                  ].map((s) => {
                    const Icon = s.icon
                    return (
                      <div key={s.label} className="bg-white rounded-2xl border border-line/70 p-5 sm:p-6 shadow-soft">
                        <div className="flex items-center justify-between mb-4">
                          <div className="w-10 h-10 rounded-xl bg-mist flex items-center justify-center text-forest">
                            <Icon size={20} />
                          </div>
                        </div>
                        <p className="font-serif text-3xl text-ink">{s.value}</p>
                        <p className="text-sm font-medium text-ink mt-1">{s.label}</p>
                        <p className="text-xs text-ink/50 mt-1">{s.note}</p>
                      </div>
                    )
                  })}
                </div>

                <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
                  <h2 className="font-serif text-2xl text-ink mb-2">Quick summary</h2>
                  <p className="text-ink/60 text-sm mb-5">A snapshot of platform activity.</p>
                  <div className="grid sm:grid-cols-2 gap-4 text-sm">
                    <div className="rounded-xl bg-mist/60 p-4 flex justify-between"><span className="text-ink/65">Users</span><span className="font-semibold text-ink">{stats.users}</span></div>
                    <div className="rounded-xl bg-mist/60 p-4 flex justify-between"><span className="text-ink/65">Drivers</span><span className="font-semibold text-ink">{stats.drivers}</span></div>
                    <div className="rounded-xl bg-mist/60 p-4 flex justify-between"><span className="text-ink/65">Rides (all)</span><span className="font-semibold text-ink">{stats.rides}</span></div>
                    <div className="rounded-xl bg-mist/60 p-4 flex justify-between"><span className="text-ink/65">Active rides</span><span className="font-semibold text-ink">{stats.activeRides}</span></div>
                    <div className="rounded-xl bg-mist/60 p-4 flex justify-between"><span className="text-ink/65">Carpools</span><span className="font-semibold text-ink">{stats.carpools}</span></div>
                    <div className="rounded-xl bg-mist/60 p-4 flex justify-between"><span className="text-ink/65">Carpool bookings</span><span className="font-semibold text-ink">{stats.bookings}</span></div>
                  </div>
                </div>
              </div>
            )}
            {/* USERS */}
            {tab === 'users' && (
              <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7 shadow-soft overflow-hidden">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="font-serif text-2xl text-ink">Users</h2>
                    <p className="text-sm text-ink/55 mt-1">All registered accounts on the platform.</p>
                  </div>
                </div>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full min-w-[760px] text-sm">
                    <thead>
                      <tr className="text-left text-ink/50 border-b border-line/70">
                        <th className="py-3 px-2 font-medium">Name</th>
                        <th className="py-3 px-2 font-medium">Phone</th>
                        <th className="py-3 px-2 font-medium">Roles</th>
                        <th className="py-3 px-2 font-medium">Joined</th>
                        <th className="py-3 px-2 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/50">
                      {users.map((u) => (
                        <tr key={u.id} className="align-top">
                          <td className="py-4 px-2">
                            <p className="font-medium text-ink">{u.full_name || '—'}</p>
                            <p className="text-xs text-ink/40 font-mono mt-1">{u.id.slice(0, 8)}...</p>
                          </td>
                          <td className="py-4 px-2 text-ink/70">{u.phone || '—'}</td>
                          <td className="py-4 px-2">
                            <div className="flex flex-wrap gap-1.5">
                              {u.is_admin && <span className="pill bg-forest/10 text-forest border-forest/20">Admin</span>}
                              {u.is_driver && <span className="pill bg-amber/15 text-amber-800 border-amber/30">Driver</span>}
                              {u.is_rider && <span className="pill bg-mist text-ink/70 border-line">Rider</span>}
                            </div>
                          </td>
                          <td className="py-4 px-2 text-ink/60 whitespace-nowrap">{formatDateTime(u.created_at)}</td>
                          <td className="py-4 px-2">
                            <div className="flex flex-wrap gap-2">
                              <button onClick={() => toggleAdmin(u)} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${u.is_admin ? 'border-red-200 text-red-700 hover:bg-red-50' : 'border-forest/20 text-forest hover:bg-forest/5'}`}>
                                {u.is_admin ? <><ShieldOff size={13} /> Revoke admin</> : <><Shield size={13} /> Make admin</>}
                              </button>
                              <button onClick={() => toggleDriver(u)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-line text-ink/70 hover:bg-mist transition-colors">
                                {u.is_driver ? 'Remove driver' : 'Make driver'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr><td colSpan={5} className="py-10 text-center text-ink/50">No users found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* RIDES */}
            {tab === 'rides' && (
              <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7 shadow-soft overflow-hidden">
                <div className="mb-6">
                  <h2 className="font-serif text-2xl text-ink">Rides</h2>
                  <p className="text-sm text-ink/55 mt-1">All ride-hailing requests on the platform.</p>
                </div>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full min-w-[980px] text-sm">
                    <thead>
                      <tr className="text-left text-ink/50 border-b border-line/70">
                        <th className="py-3 px-2 font-medium">Route</th>
                        <th className="py-3 px-2 font-medium">Rider</th>
                        <th className="py-3 px-2 font-medium">Driver</th>
                        <th className="py-3 px-2 font-medium">Fare</th>
                        <th className="py-3 px-2 font-medium">Status</th>
                        <th className="py-3 px-2 font-medium">Date</th>
                        <th className="py-3 px-2 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/50">
                      {rides.map((r) => (
                        <tr key={r.id} className="align-top">
                          <td className="py-4 px-2">
                            <p className="font-medium text-ink line-clamp-2">{r.pickup_address} → {r.dropoff_address}</p>
                            <p className="text-xs text-ink/45 mt-1">{r.distance_km ? `${r.distance_km} km` : ''} {r.payment_method ? `· ${r.payment_method}` : ''}</p>
                          </td>
                          <td className="py-4 px-2 text-ink/75">{r.rider?.full_name || '—'}</td>
                          <td className="py-4 px-2 text-ink/75">{r.driver?.full_name || <span className="text-ink/35">Unassigned</span>}</td>
                          <td className="py-4 px-2 text-ink/80 whitespace-nowrap">{formatNaira(r.fare_final || r.fare_estimate)}</td>
                          <td className="py-4 px-2"><span className={`pill ${rideStatusColor(r.status)}`}>{rideStatusLabel(r.status)}</span></td>
                          <td className="py-4 px-2 text-ink/60 whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                          <td className="py-4 px-2">
                            <div className="flex flex-wrap gap-2">
                              {!['completed', 'cancelled'].includes(r.status) && (
                                <>
                                  <button onClick={() => updateRideStatus(r.id, 'completed')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                                    <CheckCircle2 size={13} /> Complete
                                  </button>
                                  <button onClick={() => updateRideStatus(r.id, 'cancelled')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50">
                                    <Ban size={13} /> Cancel
                                  </button>
                                </>
                              )}
                              {['completed', 'cancelled'].includes(r.status) && <span className="text-xs text-ink/40">No actions</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {rides.length === 0 && (
                        <tr><td colSpan={7} className="py-10 text-center text-ink/50">No rides found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* CARPOOLS */}
            {tab === 'carpools' && (
              <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7 shadow-soft overflow-hidden">
                <div className="mb-6">
                  <h2 className="font-serif text-2xl text-ink">Carpools</h2>
                  <p className="text-sm text-ink/55 mt-1">All scheduled carpool trips posted by drivers.</p>
                </div>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full min-w-[980px] text-sm">
                    <thead>
                      <tr className="text-left text-ink/50 border-b border-line/70">
                        <th className="py-3 px-2 font-medium">Route</th>
                        <th className="py-3 px-2 font-medium">Driver</th>
                        <th className="py-3 px-2 font-medium">Departure</th>
                        <th className="py-3 px-2 font-medium">Seats</th>
                        <th className="py-3 px-2 font-medium">Price/seat</th>
                        <th className="py-3 px-2 font-medium">Status</th>
                        <th className="py-3 px-2 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/50">
                      {carpools.map((c) => (
                        <tr key={c.id} className="align-top">
                          <td className="py-4 px-2">
                            <p className="font-medium text-ink line-clamp-2">{c.origin_address} → {c.destination_address}</p>
                          </td>
                          <td className="py-4 px-2 text-ink/75">{c.driver?.full_name || '—'}</td>
                          <td className="py-4 px-2 text-ink/70 whitespace-nowrap">{formatDateTime(c.departure_time)}</td>
                          <td className="py-4 px-2 text-ink/70">{c.available_seats}/{c.total_seats}</td>
                          <td className="py-4 px-2 text-ink/80 whitespace-nowrap">{formatNaira(c.price_per_seat)}</td>
                          <td className="py-4 px-2"><span className={`pill ${rideStatusColor(c.status)}`}>{rideStatusLabel(c.status)}</span></td>
                          <td className="py-4 px-2">
                            <div className="flex flex-wrap gap-2">
                              {c.status === 'scheduled' && (
                                <>
                                  <button onClick={() => updateCarpoolStatus(c.id, 'completed')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-emerald-200 text-emerald-700 hover:bg-emerald-50">
                                    <CheckCircle2 size={13} /> Complete
                                  </button>
                                  <button onClick={() => updateCarpoolStatus(c.id, 'cancelled')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50">
                                    <XCircle size={13} /> Cancel
                                  </button>
                                </>
                              )}
                              {c.status !== 'scheduled' && <span className="text-xs text-ink/40">No actions</span>}
                            </div>
                          </td>
                        </tr>
                      ))}
                      {carpools.length === 0 && (
                        <tr><td colSpan={7} className="py-10 text-center text-ink/50">No carpools found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BOOKINGS */}
            {tab === 'bookings' && (
              <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7 shadow-soft overflow-hidden">
                <div className="mb-6">
                  <h2 className="font-serif text-2xl text-ink">Carpool bookings</h2>
                  <p className="text-sm text-ink/55 mt-1">All seat bookings made by passengers.</p>
                </div>
                <div className="overflow-x-auto -mx-2">
                  <table className="w-full min-w-[920px] text-sm">
                    <thead>
                      <tr className="text-left text-ink/50 border-b border-line/70">
                        <th className="py-3 px-2 font-medium">Passenger</th>
                        <th className="py-3 px-2 font-medium">Trip</th>
                        <th className="py-3 px-2 font-medium">Seats</th>
                        <th className="py-3 px-2 font-medium">Total</th>
                        <th className="py-3 px-2 font-medium">Status</th>
                        <th className="py-3 px-2 font-medium">Booked at</th>
                        <th className="py-3 px-2 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line/50">
                      {bookings.map((b) => (
                        <tr key={b.id} className="align-top">
                          <td className="py-4 px-2 text-ink/80">{b.passenger?.full_name || '—'}</td>
                          <td className="py-4 px-2">
                            <p className="font-medium text-ink line-clamp-2">
                              {b.carpool ? `${b.carpool.origin_address} → ${b.carpool.destination_address}` : '—'}
                            </p>
                            {b.carpool?.departure_time && <p className="text-xs text-ink/45 mt-1">{formatDateTime(b.carpool.departure_time)}</p>}
                          </td>
                          <td className="py-4 px-2 text-ink/70">{b.seats_booked}</td>
                          <td className="py-4 px-2 text-ink/80 whitespace-nowrap">{formatNaira(b.total_price)}</td>
                          <td className="py-4 px-2"><span className={`pill ${rideStatusColor(b.status)}`}>{rideStatusLabel(b.status)}</span></td>
                          <td className="py-4 px-2 text-ink/60 whitespace-nowrap">{formatDateTime(b.created_at)}</td>
                          <td className="py-4 px-2">
                            {b.status === 'confirmed' ? (
                              <button onClick={() => updateBookingStatus(b.id, 'cancelled')} className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50">
                                <Ban size={13} /> Cancel
                              </button>
                            ) : (
                              <span className="text-xs text-ink/40">No actions</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {bookings.length === 0 && (
                        <tr><td colSpan={7} className="py-10 text-center text-ink/50">No bookings found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
