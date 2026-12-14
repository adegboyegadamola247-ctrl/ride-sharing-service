'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight, Navigation, Users, Car, Clock, MapPin, Plus } from 'lucide-react'
import { formatNaira, formatDateTime, rideStatusLabel, rideStatusColor } from '@/lib/utils'
import type { Ride, Carpool, Profile } from '@/types'

export default function DashboardPage() {
  const supabase = createClient()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [recentRides, setRecentRides] = useState<Ride[]>([])
  const [upcomingCarpools, setUpcomingCarpools] = useState<Carpool[]>([])
  const [stats, setStats] = useState({ rides: 0, carpools: 0, bookings: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [profileRes, ridesRes, carpoolsRes, , ridesCount, carpoolsCount, bookingsCount] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('rides').select('*').or(`rider_id.eq.${user.id},driver_id.eq.${user.id}`).order('created_at', { ascending: false }).limit(4),
        supabase.from('carpools').select('*').eq('status', 'scheduled').gte('departure_time', new Date().toISOString()).order('departure_time', { ascending: true }).limit(3),
        supabase.from('carpool_bookings').select('id', { count: 'exact', head: true }).eq('passenger_id', user.id),
        supabase.from('rides').select('id', { count: 'exact', head: true }).or(`rider_id.eq.${user.id},driver_id.eq.${user.id}`),
        supabase.from('carpools').select('id', { count: 'exact', head: true }).eq('driver_id', user.id),
        supabase.from('carpool_bookings').select('id', { count: 'exact', head: true }).eq('passenger_id', user.id),
      ])

      setProfile(profileRes.data as Profile)
      setRecentRides((ridesRes.data as Ride[]) || [])
      setUpcomingCarpools((carpoolsRes.data as Carpool[]) || [])
      setStats({
        rides: ridesCount.count || 0,
        carpools: carpoolsCount.count || 0,
        bookings: bookingsCount.count || 0,
      })
      setLoading(false)
    }
    load()
  }, [])

  const firstName = profile?.full_name?.split(' ')[0] || 'there'
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-forest mb-1">{greeting}</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink leading-tight">
            Hello, <span className="italic text-forest">{firstName}.</span>
          </h1>
          <p className="mt-2 text-ink/60">Where are you heading today?</p>
        </div>
        <Link href="/dashboard/rides?new=1" className="btn-primary self-start">
          <Plus size={18} /> Request a ride
        </Link>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <Link href="/dashboard/rides?new=1" className="group relative overflow-hidden rounded-3xl bg-forest p-7 text-white shadow-soft hover:shadow-lift transition-all duration-300 hover:-translate-y-0.5">
          <div className="absolute -right-6 -top-6 w-32 h-32 rounded-full bg-white/10" />
          <div className="absolute right-6 bottom-6 w-16 h-16 rounded-full border border-white/10" />
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-amber flex items-center justify-center text-ink mb-5">
              <Navigation size={22} />
            </div>
            <h3 className="font-serif text-2xl mb-2">Request a ride</h3>
            <p className="text-white/70 text-[15px] leading-relaxed mb-5">Get picked up now. A nearby driver will take you where you need to go.</p>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-amberLight">
              Book now <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </Link>

        <Link href="/dashboard/carpools" className="group relative overflow-hidden rounded-3xl bg-[#F0E7D8] p-7 text-ink border border-amber/20 shadow-soft hover:shadow-lift transition-all duration-300 hover:-translate-y-0.5">
          <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-amber/15" />
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-forest mb-5 shadow-sm">
              <Users size={22} />
            </div>
            <h3 className="font-serif text-2xl mb-2">Find a carpool</h3>
            <p className="text-ink/65 text-[15px] leading-relaxed mb-5">Share a scheduled trip with others going your way and split the cost.</p>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
              Browse trips <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </Link>

        <Link href="/dashboard/drive" className="group relative overflow-hidden rounded-3xl bg-white p-7 text-ink border border-line/70 shadow-soft hover:shadow-lift transition-all duration-300 hover:-translate-y-0.5">
          <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-mist" />
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-mist flex items-center justify-center text-forest mb-5">
              <Car size={22} />
            </div>
            <h3 className="font-serif text-2xl mb-2">Drive & earn</h3>
            <p className="text-ink/65 text-[15px] leading-relaxed mb-5">Go online to accept ride requests or post a carpool trip for passengers.</p>
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
              Open driver mode <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total rides', value: stats.rides, icon: Navigation },
          { label: 'Carpools posted', value: stats.carpools, icon: Car },
          { label: 'Seats booked', value: stats.bookings, icon: Users },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-line/70 p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <span className="text-ink/50"><s.icon size={18} /></span>
              <span className="text-[11px] font-medium text-ink/40 uppercase tracking-wider">All time</span>
            </div>
            <p className="font-serif text-3xl text-ink">{loading ? '—' : s.value}</p>
            <p className="text-sm text-ink/55 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent rides */}
        <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-2xl text-ink">Recent rides</h2>
              <p className="text-sm text-ink/55 mt-1">Your latest ride-hailing activity</p>
            </div>
            <Link href="/dashboard/rides" className="text-sm font-semibold text-forest hover:underline underline-offset-4">View all</Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl bg-mist animate-pulse" />)}
            </div>
          ) : recentRides.length === 0 ? (
            <div className="py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-mist flex items-center justify-center mx-auto mb-4 text-ink/40">
                <Navigation size={24} />
              </div>
              <p className="font-medium text-ink mb-1">No rides yet</p>
              <p className="text-sm text-ink/55 mb-5">Your ride history will show up here.</p>
              <Link href="/dashboard/rides?new=1" className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
                Request your first ride <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentRides.map((ride) => (
                <div key={ride.id} className="flex items-start gap-4 py-3 border-b border-line/50 last:border-0 last:pb-0">
                  <div className="w-10 h-10 rounded-xl bg-mist flex items-center justify-center text-forest flex-shrink-0 mt-0.5">
                    <MapPin size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{ride.pickup_address} → {ride.dropoff_address}</p>
                    <p className="text-xs text-ink/50 mt-1">{formatDateTime(ride.created_at)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`pill ${rideStatusColor(ride.status)}`}>{rideStatusLabel(ride.status)}</span>
                    {ride.fare_estimate && <p className="text-xs text-ink/50 mt-1.5">{formatNaira(ride.fare_estimate)}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming carpools */}
        <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-2xl text-ink">Available carpools</h2>
              <p className="text-sm text-ink/55 mt-1">Upcoming shared trips you can join</p>
            </div>
            <Link href="/dashboard/carpools" className="text-sm font-semibold text-forest hover:underline underline-offset-4">See all</Link>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-mist animate-pulse" />)}
            </div>
          ) : upcomingCarpools.length === 0 ? (
            <div className="py-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-mist flex items-center justify-center mx-auto mb-4 text-ink/40">
                <Users size={24} />
              </div>
              <p className="font-medium text-ink mb-1">No carpools available</p>
              <p className="text-sm text-ink/55 mb-5">Be the first to post a shared trip.</p>
              <Link href="/dashboard/carpools/create" className="inline-flex items-center gap-2 text-sm font-semibold text-forest">
                Post a carpool <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {upcomingCarpools.map((c) => (
                <Link key={c.id} href="/dashboard/carpools" className="block p-4 rounded-2xl border border-line/60 hover:border-forest/20 hover:bg-mist/40 transition-all">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">{c.origin_address} → {c.destination_address}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-ink/55">
                        <span className="inline-flex items-center gap-1"><Clock size={13} /> {formatDateTime(c.departure_time)}</span>
                        <span className="inline-flex items-center gap-1"><Users size={13} /> {c.available_seats} seat{c.available_seats !== 1 ? 's' : ''} left</span>
                      </div>
                    </div>
                    <p className="font-serif text-lg text-forest flex-shrink-0">{formatNaira(c.price_per_seat)}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
