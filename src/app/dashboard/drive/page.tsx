'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Car, MapPin, Navigation, ArrowRight, Clock, AlertCircle, Plus } from 'lucide-react'
import { formatNaira, formatDateTime, rideStatusLabel, rideStatusColor } from '@/lib/utils'
import type { Ride, DriverProfile, Profile } from '@/types'

export default function DrivePage() {
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [driverProfile, setDriverProfile] = useState<DriverProfile | null>(null)
  const [openRides, setOpenRides] = useState<Ride[]>([])
  const [myActiveRide, setMyActiveRide] = useState<Ride | null>(null)
  const [myDriveHistory, setMyDriveHistory] = useState<Ride[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  // Vehicle form
  const [vehicleMake, setVehicleMake] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [vehicleColor, setVehicleColor] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [seats, setSeats] = useState('4')
  const [editingVehicle, setEditingVehicle] = useState(false)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)

    const [, driverRes, openRes, activeRes, historyRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('driver_profiles').select('*').eq('user_id', user.id).single(),
      supabase.from('rides').select('*').eq('status', 'requested').is('driver_id', null).order('created_at', { ascending: false }).limit(20),
      supabase.from('rides').select('*').eq('driver_id', user.id).in('status', ['accepted', 'driver_arrived', 'in_progress']).order('created_at', { ascending: false }).limit(1),
      supabase.from('rides').select('*').eq('driver_id', user.id).in('status', ['completed', 'cancelled']).order('created_at', { ascending: false }).limit(10),
    ])
    const dp = driverRes.data as DriverProfile | null
    setDriverProfile(dp)
    if (dp) {
      setVehicleMake(dp.vehicle_make || '')
      setVehicleModel(dp.vehicle_model || '')
      setVehicleColor(dp.vehicle_color || '')
      setPlateNumber(dp.plate_number || '')
      setSeats(String(dp.seats_available || 4))
    }
    setOpenRides((openRes.data as Ride[]) || [])
    setMyActiveRide((activeRes.data as Ride[] | null)?.[0] || null)
    setMyDriveHistory((historyRes.data as Ride[]) || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  // realtime for open rides
  useEffect(() => {
    const channel = supabase
      .channel('open-rides')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, () => { load() })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [load])

  const ensureDriverProfile = async () => {
    if (!userId) return null
    if (driverProfile) return driverProfile
    const { data } = await supabase.from('driver_profiles').upsert({
      user_id: userId,
      is_online: false,
      is_available: true,
    }, { onConflict: 'user_id' }).select().single()
    if (data) {
      setDriverProfile(data as DriverProfile)
      await supabase.from('profiles').update({ is_driver: true }).eq('id', userId)
    }
    return data as DriverProfile | null
  }

  const toggleOnline = async () => {
    setSaving(true)
    const dp = await ensureDriverProfile()
    if (!dp) { setSaving(false); return }
    const { data } = await supabase.from('driver_profiles').update({ is_online: !dp.is_online }).eq('user_id', userId).select().single()
    if (data) setDriverProfile(data as DriverProfile)
    setSaving(false)
  }

  const saveVehicle = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    setSaving(true)
    setError('')
    await ensureDriverProfile()
    const { data, error } = await supabase.from('driver_profiles').upsert({
      user_id: userId,
      vehicle_make: vehicleMake,
      vehicle_model: vehicleModel,
      vehicle_color: vehicleColor,
      plate_number: plateNumber,
      seats_available: parseInt(seats) || 4,
      is_available: true,
    }, { onConflict: 'user_id' }).select().single()
    if (error) setError(error.message)
    else { setDriverProfile(data as DriverProfile); setEditingVehicle(false); await supabase.from('profiles').update({ is_driver: true }).eq('id', userId) }
    setSaving(false)
  }

  const acceptRide = async (rideId: string) => {
    if (!userId) return
    setError('')
    await ensureDriverProfile()
    const { error } = await supabase.from('rides').update({
      driver_id: userId,
      status: 'accepted',
      accepted_at: new Date().toISOString(),
    }).eq('id', rideId).is('driver_id', null).eq('status', 'requested')
    if (error) setError(error.message)
    load()
  }

  const updateRideStatus = async (rideId: string, status: string) => {
    const patch: Record<string, unknown> = { status }
    const now = new Date().toISOString()
    if (status === 'driver_arrived') patch.accepted_at = patch.accepted_at || now
    if (status === 'in_progress') patch.started_at = now
    if (status === 'completed') { patch.completed_at = now; patch.fare_final = myActiveRide?.fare_estimate || null }
    if (status === 'cancelled') { patch.cancelled_at = now; patch.cancel_reason = 'Cancelled by driver' }
    await supabase.from('rides').update(patch).eq('id', rideId)
    load()
  }

  const isOnline = driverProfile?.is_online ?? false
  const hasVehicle = !!(driverProfile?.vehicle_make || driverProfile?.plate_number)

  const nextStatusAction = (status: string) => {
    if (status === 'accepted') return { label: 'I have arrived', next: 'driver_arrived' }
    if (status === 'driver_arrived') return { label: 'Start trip', next: 'in_progress' }
    if (status === 'in_progress') return { label: 'Complete trip', next: 'completed' }
    return null
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest mb-1">Driver mode</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink">Drive & earn</h1>
          <p className="mt-2 text-ink/60">Accept ride requests and manage your trips.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/carpools/create" className="btn-secondary !py-3">
            <Plus size={17} /> Post a carpool
          </Link>
          <button onClick={toggleOnline} disabled={saving} className={`inline-flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold transition-all ${isOnline ? 'bg-forest text-white hover:bg-moss' : 'bg-white border border-line text-ink hover:border-forest/30'}`}>
            <span className={`w-2.5 h-2.5 rounded-full ${isOnline ? 'bg-emerald-400 animate-pulse' : 'bg-ink/25'}`} />
            {isOnline ? 'You are online' : 'Go online'}
          </button>
        </div>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {/* Vehicle setup */}
      <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-mist flex items-center justify-center text-forest flex-shrink-0">
              <Car size={22} />
            </div>
            <div>
              <h2 className="font-serif text-xl text-ink">Your vehicle</h2>
              {hasVehicle && !editingVehicle ? (
                <p className="text-sm text-ink/60 mt-1">
                  {[driverProfile?.vehicle_color, driverProfile?.vehicle_make, driverProfile?.vehicle_model].filter(Boolean).join(' ')}
                  {driverProfile?.plate_number ? ` · ${driverProfile.plate_number}` : ''}
                  {driverProfile?.seats_available ? ` · ${driverProfile.seats_available} seats` : ''}
                </p>
              ) : (
                <p className="text-sm text-ink/60 mt-1">Add your vehicle details so riders can identify you.</p>
              )}
            </div>
          </div>
          {hasVehicle && !editingVehicle && (
            <button onClick={() => setEditingVehicle(true)} className="text-sm font-semibold text-forest hover:underline underline-offset-4">Edit</button>
          )}
        </div>

        {(!hasVehicle || editingVehicle) && (
          <form onSubmit={saveVehicle} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="input-label">Vehicle make</label>
              <input className="input-field" placeholder="e.g. Toyota" value={vehicleMake} onChange={e => setVehicleMake(e.target.value)} />
            </div>
            <div>
              <label className="input-label">Model</label>
              <input className="input-field" placeholder="e.g. Corolla" value={vehicleModel} onChange={e => setVehicleModel(e.target.value)} />
            </div>
            <div>
              <label className="input-label">Color</label>
              <input className="input-field" placeholder="e.g. Silver" value={vehicleColor} onChange={e => setVehicleColor(e.target.value)} />
            </div>
            <div>
              <label className="input-label">Plate number</label>
              <input className="input-field" placeholder="e.g. ABC-123XY" value={plateNumber} onChange={e => setPlateNumber(e.target.value)} />
            </div>
            <div>
              <label className="input-label">Seats available</label>
              <input className="input-field" type="number" min="1" max="8" value={seats} onChange={e => setSeats(e.target.value)} />
            </div>
            <div className="flex items-end gap-3">
              <button type="submit" disabled={saving} className="btn-primary !py-3">{saving ? 'Saving...' : 'Save vehicle'}</button>
              {editingVehicle && <button type="button" onClick={() => setEditingVehicle(false)} className="btn-secondary !py-3">Cancel</button>}
            </div>
          </form>
        )}
      </div>

      {/* Active drive */}
      {myActiveRide && (
        <div className="bg-forest text-white rounded-3xl p-6 sm:p-8 shadow-lift">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-amberLight text-sm font-semibold mb-1">Active trip</p>
              <h2 className="font-serif text-2xl sm:text-3xl">Current passenger ride</h2>
            </div>
            <span className="pill bg-white/15 text-white border-white/20">{rideStatusLabel(myActiveRide.status)}</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex gap-3 items-start">
                <MapPin size={18} className="text-amberLight mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-white/55 uppercase tracking-wide">Pickup</p>
                  <p className="text-sm">{myActiveRide.pickup_address}</p>
                </div>
              </div>
              <div className="flex gap-3 items-start">
                <Navigation size={18} className="text-amberLight mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-white/55 uppercase tracking-wide">Drop-off</p>
                  <p className="text-sm">{myActiveRide.dropoff_address}</p>
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-white/60">Fare</span><span className="font-semibold text-amberLight">{formatNaira(myActiveRide.fare_estimate)}</span></div>
              <div className="flex justify-between"><span className="text-white/60">Distance</span><span>{myActiveRide.distance_km ? `${myActiveRide.distance_km} km` : '—'}</span></div>
              <div className="flex justify-between"><span className="text-white/60">Payment</span><span className="capitalize">{myActiveRide.payment_method}</span></div>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-white/15 flex flex-wrap gap-3">
            {nextStatusAction(myActiveRide.status) && (
              <button onClick={() => updateRideStatus(myActiveRide.id, nextStatusAction(myActiveRide.status)!.next)} className="btn-amber">
                {nextStatusAction(myActiveRide.status)!.label} <ArrowRight size={18} />
              </button>
            )}
            {myActiveRide.status !== 'completed' && myActiveRide.status !== 'cancelled' && (
              <button onClick={() => updateRideStatus(myActiveRide.id, 'cancelled')} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-all">
                Cancel trip
              </button>
            )}
          </div>
        </div>
      )}

      {/* Open ride requests */}
      <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="font-serif text-2xl text-ink">Open ride requests</h2>
            <p className="text-sm text-ink/55 mt-1">
              {isOnline ? 'Passengers looking for a driver right now.' : 'Go online to start accepting requests.'}
            </p>
          </div>
          <span className="pill bg-mist text-ink/70 border-line">{openRides.length} open</span>
        </div>

        {!isOnline && !myActiveRide && (
          <div className="mb-5 rounded-2xl bg-amber/10 border border-amber/20 px-5 py-4 flex items-start gap-3 text-sm text-amber-900">
            <AlertCircle size={18} className="mt-0.5 flex-shrink-0" />
            <p>You&apos;re currently offline. Turn on <span className="font-semibold">Go online</span> to let riders know you&apos;re available, then accept a request below.</p>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 bg-mist rounded-xl animate-pulse" />)}</div>
        ) : openRides.length === 0 ? (
          <div className="py-10 text-center">
            <div className="w-14 h-14 rounded-2xl bg-mist flex items-center justify-center mx-auto mb-4 text-ink/40"><Navigation size={24} /></div>
            <p className="font-medium text-ink mb-1">No open requests</p>
            <p className="text-sm text-ink/55">When riders request a ride, it will appear here in real time.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {openRides.map((ride) => (
              <div key={ride.id} className="rounded-2xl border border-line/70 p-5 hover:border-forest/20 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-sm font-medium text-ink mb-2">
                      <MapPin size={15} className="text-forest flex-shrink-0" />
                      <span className="truncate">{ride.pickup_address}</span>
                      <ArrowRight size={14} className="text-ink/30 flex-shrink-0" />
                      <span className="truncate">{ride.dropoff_address}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink/55">
                      <span className="inline-flex items-center gap-1"><Clock size={13} /> {formatDateTime(ride.created_at)}</span>
                      {ride.distance_km && <span>{ride.distance_km} km</span>}
                      <span className="capitalize">{ride.payment_method}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="font-serif text-2xl text-forest">{formatNaira(ride.fare_estimate)}</p>
                    <button
                      onClick={() => acceptRide(ride.id)}
                      disabled={!!myActiveRide || !isOnline}
                      className="btn-primary !py-2.5 !px-5 text-sm disabled:opacity-40"
                    >
                      Accept
                    </button>
                  </div>
                </div>
                {ride.notes && <p className="mt-3 text-xs text-ink/55 bg-mist/60 rounded-lg px-3 py-2">Note: {ride.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Drive history */}
      <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
        <h2 className="font-serif text-2xl text-ink mb-1">Completed drives</h2>
        <p className="text-sm text-ink/55 mb-6">Trips you&apos;ve handled as a driver.</p>
        {myDriveHistory.length === 0 ? (
          <p className="text-sm text-ink/50 py-6 text-center">No completed drives yet.</p>
        ) : (
          <div className="divide-y divide-line/60">
            {myDriveHistory.map(ride => (
              <div key={ride.id} className="py-4 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 text-sm font-medium text-ink">
                    <span className="truncate">{ride.pickup_address}</span>
                    <ArrowRight size={14} className="text-ink/30 flex-shrink-0" />
                    <span className="truncate">{ride.dropoff_address}</span>
                  </div>
                  <p className="text-xs text-ink/50 mt-1">{formatDateTime(ride.created_at)}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-ink/80">{formatNaira(ride.fare_final || ride.fare_estimate)}</span>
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
