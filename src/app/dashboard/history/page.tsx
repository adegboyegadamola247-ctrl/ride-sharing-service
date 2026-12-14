'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { ArrowRight, Navigation, Users } from 'lucide-react'
import { formatNaira, formatDateTime, rideStatusLabel, rideStatusColor } from '@/lib/utils'
import type { Ride, CarpoolBooking, Carpool } from '@/types'

export default function HistoryPage() {
  const supabase = createClient()
  const [rides, setRides] = useState<Ride[]>([])
  const [bookings, setBookings] = useState<(CarpoolBooking & { carpool?: Carpool })[]>([])
  const [tab, setTab] = useState<'rides' | 'carpools'>('rides')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const [ridesRes, bookingsRes] = await Promise.all([
        supabase.from('rides').select('*').or(`rider_id.eq.${user.id},driver_id.eq.${user.id}`).order('created_at', { ascending: false }).limit(50),
        supabase.from('carpool_bookings').select('*, carpool:carpools(*)').eq('passenger_id', user.id).order('created_at', { ascending: false }).limit(50),
      ])
      setRides((ridesRes.data as Ride[]) || [])
      setBookings((bookingsRes.data as (CarpoolBooking & { carpool?: Carpool })[]) || [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-forest mb-1">Activity</p>
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">History</h1>
        <p className="mt-2 text-ink/60">All your rides and carpool bookings in one place.</p>
      </div>

      <div className="flex gap-2 border-b border-line/70">
        <button onClick={() => setTab('rides')} className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${tab === 'rides' ? 'border-forest text-forest' : 'border-transparent text-ink/50 hover:text-ink'}`}>
          <span className="inline-flex items-center gap-2"><Navigation size={16} /> Rides</span>
        </button>
        <button onClick={() => setTab('carpools')} className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${tab === 'carpools' ? 'border-forest text-forest' : 'border-transparent text-ink/50 hover:text-ink'}`}>
          <span className="inline-flex items-center gap-2"><Users size={16} /> Carpool bookings</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
        {loading ? (
          <div className="space-y-3">{[1,2,3,4].map(i => <div key={i} className="h-16 bg-mist rounded-xl animate-pulse" />)}</div>
        ) : tab === 'rides' ? (
          rides.length === 0 ? (
            <p className="text-ink/55 py-10 text-center">No ride history yet.</p>
          ) : (
            <div className="divide-y divide-line/60">
              {rides.map(ride => (
                <div key={ride.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                  <div className="w-10 h-10 rounded-xl bg-mist flex items-center justify-center text-forest flex-shrink-0 hidden sm:flex">
                    <Navigation size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-ink">
                      <span className="truncate">{ride.pickup_address}</span>
                      <ArrowRight size={14} className="text-ink/30 flex-shrink-0" />
                      <span className="truncate">{ride.dropoff_address}</span>
                    </div>
                    <p className="text-xs text-ink/50 mt-1">{formatDateTime(ride.created_at)} {ride.distance_km ? `· ${ride.distance_km} km` : ''} · <span className="capitalize">{ride.payment_method}</span></p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-ink/80">{formatNaira(ride.fare_final || ride.fare_estimate)}</span>
                    <span className={`pill ${rideStatusColor(ride.status)}`}>{rideStatusLabel(ride.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          bookings.length === 0 ? (
            <p className="text-ink/55 py-10 text-center">No carpool bookings yet.</p>
          ) : (
            <div className="divide-y divide-line/60">
              {bookings.map(b => (
                <div key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                  <div className="w-10 h-10 rounded-xl bg-mist flex items-center justify-center text-forest flex-shrink-0 hidden sm:flex">
                    <Users size={18} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">
                      {b.carpool ? `${b.carpool.origin_address} → ${b.carpool.destination_address}` : 'Carpool trip'}
                    </p>
                    <p className="text-xs text-ink/50 mt-1">
                      {b.carpool ? formatDateTime(b.carpool.departure_time) : formatDateTime(b.created_at)} · {b.seats_booked} seat{b.seats_booked > 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-ink/80">{formatNaira(b.total_price)}</span>
                    <span className={`pill ${rideStatusColor(b.status)}`}>{rideStatusLabel(b.status)}</span>
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
