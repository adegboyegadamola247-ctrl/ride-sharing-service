'use client'

import { Suspense, useEffect, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { MapPin, Navigation, ArrowRight, X, LocateFixed } from 'lucide-react'
import { formatNaira, formatDateTime, rideStatusLabel, rideStatusColor, estimateFare, haversineKm } from '@/lib/utils'
import type { Ride, Profile } from '@/types'

type PlaceSuggestion = {
  display_name: string
  lat: string
  lon: string
}

function RideRequestForm({ onCreated, onCancel }: { onCreated: () => void; onCancel: () => void }) {
  const supabase = createClient()
  const [pickup, setPickup] = useState('')
  const [dropoff, setDropoff] = useState('')
  const [pickupCoords, setPickupCoords] = useState<{lat:number;lng:number}|null>(null)
  const [dropoffCoords, setDropoffCoords] = useState<{lat:number;lng:number}|null>(null)
  const [notes, setNotes] = useState('')
  const [payment, setPayment] = useState('cash')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [pickupSuggestions, setPickupSuggestions] = useState<PlaceSuggestion[]>([])
  const [dropoffSuggestions, setDropoffSuggestions] = useState<PlaceSuggestion[]>([])

  const searchPlace = async (q: string, type: 'pickup' | 'dropoff') => {
    if (q.length < 3) {
      if (type === 'pickup') setPickupSuggestions([])
      else setDropoffSuggestions([])
      return
    }
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=5&countrycodes=ng`)
      const data = await res.json()
      if (type === 'pickup') setPickupSuggestions(data)
      else setDropoffSuggestions(data)
    } catch {
      // ignore
    }
  }

  // debounce
  useEffect(() => {
    const t = setTimeout(() => { if (pickup && !pickupCoords) searchPlace(pickup, 'pickup') }, 450)
    return () => clearTimeout(t)
  }, [pickup, pickupCoords])

  useEffect(() => {
    const t = setTimeout(() => { if (dropoff && !dropoffCoords) searchPlace(dropoff, 'dropoff') }, 450)
    return () => clearTimeout(t)
  }, [dropoff, dropoffCoords])

  const distanceKm = pickupCoords && dropoffCoords
    ? haversineKm(pickupCoords.lat, pickupCoords.lng, dropoffCoords.lat, dropoffCoords.lng)
    : null
  const fare = distanceKm ? estimateFare(distanceKm) : null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Please log in again.'); setLoading(false); return }

    const { error } = await supabase.from('rides').insert({
      rider_id: user.id,
      pickup_address: pickup,
      pickup_lat: pickupCoords?.lat || null,
      pickup_lng: pickupCoords?.lng || null,
      dropoff_address: dropoff,
      dropoff_lat: dropoffCoords?.lat || null,
      dropoff_lng: dropoffCoords?.lng || null,
      distance_km: distanceKm ? Number(distanceKm.toFixed(2)) : null,
      fare_estimate: fare,
      payment_method: payment,
      notes: notes || null,
      status: 'requested',
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    onCreated()
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return
    navigator.geolocation.getCurrentPosition(async (pos) => {
      const { latitude, longitude } = pos.coords
      setPickupCoords({ lat: latitude, lng: longitude })
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`)
        const data = await res.json()
        setPickup(data.display_name?.split(',').slice(0,3).join(',') || `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
      } catch {
        setPickup(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`)
      }
      setPickupSuggestions([])
    })
  }

  return (
    <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-8 shadow-soft">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-semibold text-forest mb-1">Ride-hailing</p>
          <h2 className="font-serif text-2xl sm:text-3xl text-ink">Request a ride</h2>
          <p className="text-ink/60 text-sm mt-1">Enter your pickup and destination. A nearby driver will accept your request.</p>
        </div>
        <button onClick={onCancel} className="p-2 rounded-lg hover:bg-mist text-ink/50"><X size={20} /></button>
      </div>

      {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="relative">
          <label className="input-label">Pickup location</label>
          <div className="relative">
            <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-forest" />
            <input className="input-field !pl-11 !pr-11" placeholder="Where should we pick you up?" value={pickup}
              onChange={e => { setPickup(e.target.value); setPickupCoords(null) }} required />
            <button type="button" onClick={useCurrentLocation} className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-ink/40 hover:text-forest" title="Use current location">
              <LocateFixed size={18} />
            </button>
          </div>
          {pickupSuggestions.length > 0 && (
            <div className="absolute z-20 mt-1 w-full bg-white border border-line rounded-xl shadow-lift overflow-hidden">
              {pickupSuggestions.map((s, i) => (
                <button type="button" key={i} className="w-full text-left px-4 py-3 text-sm hover:bg-mist border-b border-line/50 last:border-0"
                  onClick={() => { setPickup(s.display_name.split(',').slice(0,3).join(',')); setPickupCoords({lat: parseFloat(s.lat), lng: parseFloat(s.lon)}); setPickupSuggestions([]) }}>
                  <span className="line-clamp-1">{s.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <label className="input-label">Destination</label>
          <div className="relative">
            <Navigation size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-coral" />
            <input className="input-field !pl-11" placeholder="Where are you going?" value={dropoff}
              onChange={e => { setDropoff(e.target.value); setDropoffCoords(null) }} required />
          </div>
          {dropoffSuggestions.length > 0 && (
            <div className="absolute z-20 mt-1 w-full bg-white border border-line rounded-xl shadow-lift overflow-hidden">
              {dropoffSuggestions.map((s, i) => (
                <button type="button" key={i} className="w-full text-left px-4 py-3 text-sm hover:bg-mist border-b border-line/50 last:border-0"
                  onClick={() => { setDropoff(s.display_name.split(',').slice(0,3).join(',')); setDropoffCoords({lat: parseFloat(s.lat), lng: parseFloat(s.lon)}); setDropoffSuggestions([]) }}>
                  <span className="line-clamp-1">{s.display_name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Payment method</label>
            <select className="input-field" value={payment} onChange={e => setPayment(e.target.value)}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="wallet">Wallet</option>
            </select>
          </div>
          <div>
            <label className="input-label">Note to driver (optional)</label>
            <input className="input-field" placeholder="e.g. I'm at the gate" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>

        {/* Fare estimate */}
        <div className="rounded-2xl bg-mist/70 border border-line/60 p-5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-ink">Estimated fare</p>
            <p className="text-xs text-ink/55 mt-1">
              {distanceKm ? `${distanceKm.toFixed(1)} km estimated distance` : 'Select locations from suggestions for an accurate estimate'}
            </p>
          </div>
          <p className="font-serif text-3xl text-forest">{fare ? formatNaira(fare) : '₦—'}</p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Requesting...' : 'Confirm ride request'} <ArrowRight size={18} />
          </button>
          <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  )
}

function ActiveRideCard({ ride, onRefresh }: { ride: Ride; onRefresh: () => void }) {
  const supabase = createClient()
  const [cancelling, setCancelling] = useState(false)
  const [driver, setDriver] = useState<Profile | null>(null)

  useEffect(() => {
    const loadDriver = async () => {
      if (!ride.driver_id) { setDriver(null); return }
      const { data } = await supabase.from('profiles').select('*').eq('id', ride.driver_id).single()
      setDriver(data as Profile)
    }
    loadDriver()
  }, [ride.driver_id])

  const cancelRide = async () => {
    setCancelling(true)
    await supabase.from('rides').update({ status: 'cancelled', cancelled_at: new Date().toISOString(), cancel_reason: 'Cancelled by rider' }).eq('id', ride.id)
    setCancelling(false)
    onRefresh()
  }

  const steps = ['requested', 'accepted', 'driver_arrived', 'in_progress', 'completed']
  const currentIdx = steps.indexOf(ride.status)

  return (
    <div className="bg-white rounded-3xl border border-forest/15 p-6 sm:p-8 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <p className="text-sm font-semibold text-forest mb-1">Active ride</p>
          <h2 className="font-serif text-2xl text-ink">Your ride is {rideStatusLabel(ride.status).toLowerCase()}</h2>
        </div>
        <span className={`pill ${rideStatusColor(ride.status)}`}>{rideStatusLabel(ride.status)}</span>
      </div>

      {/* Progress */}
      {ride.status !== 'cancelled' && (
        <div className="mb-7">
          <div className="flex items-center justify-between">
            {steps.map((s, i) => (
              <div key={s} className="flex items-center flex-1 last:flex-none">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${i <= currentIdx ? 'bg-forest text-white' : 'bg-mist text-ink/35'}`}>
                  {i < currentIdx ? '✓' : i + 1}
                </div>
                {i < steps.length - 1 && <div className={`h-1 flex-1 mx-1 sm:mx-2 rounded ${i < currentIdx ? 'bg-forest' : 'bg-mist'}`} />}
              </div>
            ))}
          </div>
          <div className="flex justify-between mt-2 text-[10px] sm:text-[11px] text-ink/45">
            <span>Requested</span><span>Accepted</span><span>Arrived</span><span>In progress</span><span>Done</span>
          </div>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div className="flex gap-3 items-start">
            <div className="mt-1 w-2.5 h-2.5 rounded-full bg-forest ring-4 ring-forest/10 flex-shrink-0" />
            <div>
              <p className="text-[11px] text-ink/45 uppercase tracking-wide">Pickup</p>
              <p className="text-sm font-medium text-ink">{ride.pickup_address}</p>
            </div>
          </div>
          <div className="ml-[4px] w-px h-3 bg-line" />
          <div className="flex gap-3 items-start">
            <div className="mt-1 w-2.5 h-2.5 rounded-full bg-coral ring-4 ring-coral/10 flex-shrink-0" />
            <div>
              <p className="text-[11px] text-ink/45 uppercase tracking-wide">Drop-off</p>
              <p className="text-sm font-medium text-ink">{ride.dropoff_address}</p>
            </div>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between"><span className="text-ink/55">Fare estimate</span><span className="font-semibold text-forest">{formatNaira(ride.fare_estimate)}</span></div>
          <div className="flex justify-between"><span className="text-ink/55">Distance</span><span className="text-ink">{ride.distance_km ? `${ride.distance_km} km` : '—'}</span></div>
          <div className="flex justify-between"><span className="text-ink/55">Payment</span><span className="text-ink capitalize">{ride.payment_method}</span></div>
          <div className="flex justify-between"><span className="text-ink/55">Requested</span><span className="text-ink">{formatDateTime(ride.requested_at)}</span></div>
        </div>
      </div>

      {driver && (
        <div className="mt-6 pt-6 border-t border-line/70 flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-amber/20 flex items-center justify-center text-amber-900 font-bold">
            {(driver.full_name || 'D').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-ink">{driver.full_name || 'Driver'}</p>
            <p className="text-xs text-ink/55">Your driver {driver.phone ? `· ${driver.phone}` : ''}</p>
          </div>
        </div>
      )}

      {['requested', 'accepted', 'driver_arrived'].includes(ride.status) && (
        <div className="mt-6 pt-6 border-t border-line/70">
          <button onClick={cancelRide} disabled={cancelling} className="text-sm font-medium text-red-600 hover:text-red-700">
            {cancelling ? 'Cancelling...' : 'Cancel this ride'}
          </button>
        </div>
      )}
    </div>
  )
}

function RidesPageInner() {
  const supabase = createClient()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [rides, setRides] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)
  const [showNew, setShowNew] = useState(searchParams.get('new') === '1')
  const [userId, setUserId] = useState<string | null>(null)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)
    const { data } = await supabase
      .from('rides')
      .select('*')
      .eq('rider_id', user.id)
      .order('created_at', { ascending: false })
      .limit(20)
    setRides((data as Ride[]) || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // Realtime subscription for ride updates
  useEffect(() => {
    if (!userId) return
    const channel = supabase
      .channel('my-rides')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides', filter: `rider_id=eq.${userId}` }, () => {
        load()
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [userId, load])

  const activeRide = rides.find(r => ['requested', 'accepted', 'driver_arrived', 'in_progress'].includes(r.status))
  const pastRides = rides.filter(r => !activeRide || r.id !== activeRide.id)

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest mb-1">Ride-hailing</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink">My rides</h1>
          <p className="mt-2 text-ink/60">Request a ride and track it in real time.</p>
        </div>
        {!showNew && !activeRide && (
          <button onClick={() => setShowNew(true)} className="btn-primary self-start">
            <Navigation size={18} /> Request a ride
          </button>
        )}
      </div>

      {showNew && !activeRide && (
        <RideRequestForm
          onCreated={() => { setShowNew(false); router.replace('/dashboard/rides'); load() }}
          onCancel={() => { setShowNew(false); router.replace('/dashboard/rides') }}
        />
      )}

      {activeRide && <ActiveRideCard ride={activeRide} onRefresh={load} />}

      <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
        <h2 className="font-serif text-2xl text-ink mb-1">Ride history</h2>
        <p className="text-sm text-ink/55 mb-6">All your previous ride requests.</p>

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-16 bg-mist rounded-xl animate-pulse" />)}</div>
        ) : pastRides.length === 0 ? (
          <div className="py-10 text-center text-ink/55">
            <p>No past rides yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-line/60">
            {pastRides.map(ride => (
              <div key={ride.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-ink">
                    <span className="truncate">{ride.pickup_address}</span>
                    <ArrowRight size={14} className="text-ink/30 flex-shrink-0" />
                    <span className="truncate">{ride.dropoff_address}</span>
                  </div>
                  <p className="text-xs text-ink/50 mt-1">{formatDateTime(ride.created_at)} {ride.distance_km ? `· ${ride.distance_km} km` : ''}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-ink/80">{formatNaira(ride.fare_estimate)}</span>
                  <span className={`pill ${rideStatusColor(ride.status)}`}>{rideStatusLabel(ride.status)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function RidesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-ink/50">Loading...</div>}>
      <RidesPageInner />
    </Suspense>
  )
}
