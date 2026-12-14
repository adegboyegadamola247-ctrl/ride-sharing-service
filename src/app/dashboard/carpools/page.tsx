'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Users, Clock, MapPin, ArrowRight, Plus, Search, Calendar, X, CheckCircle2 } from 'lucide-react'
import { formatNaira, formatDateTime, rideStatusLabel, rideStatusColor } from '@/lib/utils'
import type { Carpool, CarpoolBooking, Profile } from '@/types'

type CarpoolWithDriver = Carpool & { driver?: Profile }

export default function CarpoolsPage() {
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [tab, setTab] = useState<'browse' | 'mine'>('browse')
  const [carpools, setCarpools] = useState<CarpoolWithDriver[]>([])
  const [myBookings, setMyBookings] = useState<(CarpoolBooking & { carpool?: Carpool })[]>([])
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [bookingId, setBookingId] = useState<string | null>(null)
  const [seatsToBook, setSeatsToBook] = useState(1)
  const [actionLoading, setActionLoading] = useState(false)
  const [message, setMessage] = useState<{type:'success'|'error', text:string}|null>(null)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)

    const [carpoolsRes, bookingsRes] = await Promise.all([
      supabase.from('carpools').select('*, driver:profiles!carpools_driver_id_fkey(*)').eq('status', 'scheduled').gte('departure_time', new Date().toISOString()).order('departure_time', { ascending: true }).limit(30),
      supabase.from('carpool_bookings').select('*, carpool:carpools(*)').eq('passenger_id', user.id).order('created_at', { ascending: false }).limit(20),
    ])

    setCarpools((carpoolsRes.data as CarpoolWithDriver[]) || [])
    setMyBookings((bookingsRes.data as (CarpoolBooking & { carpool?: Carpool })[]) || [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  useEffect(() => {
    const channel = supabase
      .channel('carpools-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'carpools' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'carpool_bookings' }, () => load())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [load])

  const filtered = carpools.filter(c => {
    if (!q.trim()) return true
    const s = q.toLowerCase()
    return c.origin_address.toLowerCase().includes(s) || c.destination_address.toLowerCase().includes(s) || (c.driver?.full_name || '').toLowerCase().includes(s)
  })

  const openBooking = (carpool: CarpoolWithDriver) => {
    setBookingId(carpool.id)
    setSeatsToBook(1)
    setMessage(null)
  }

  const confirmBooking = async (carpool: CarpoolWithDriver) => {
    if (!userId) return
    setActionLoading(true)
    setMessage(null)

    if (carpool.driver_id === userId) {
      setMessage({ type: 'error', text: "You can't book your own carpool." })
      setActionLoading(false)
      return
    }
    if (seatsToBook > carpool.available_seats) {
      setMessage({ type: 'error', text: 'Not enough seats available.' })
      setActionLoading(false)
      return
    }

    // Check existing booking
    const { data: existing } = await supabase.from('carpool_bookings').select('id').eq('carpool_id', carpool.id).eq('passenger_id', userId).maybeSingle()
    if (existing) {
      setMessage({ type: 'error', text: 'You have already booked this carpool.' })
      setActionLoading(false)
      return
    }

    const total = seatsToBook * Number(carpool.price_per_seat)
    const { error } = await supabase.from('carpool_bookings').insert({
      carpool_id: carpool.id,
      passenger_id: userId,
      seats_booked: seatsToBook,
      status: 'confirmed',
      total_price: total,
    })

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      // Create notification for driver
      await supabase.from('notifications').insert({
        user_id: carpool.driver_id,
        title: 'New carpool booking',
        message: `Someone booked ${seatsToBook} seat(s) for your trip to ${carpool.destination_address}.`,
        type: 'booking',
        data: { carpool_id: carpool.id }
      })
      setMessage({ type: 'success', text: 'Seat booked successfully!' })
      setBookingId(null)
      load()
    }
    setActionLoading(false)
  }

  const cancelBooking = async (booking: CarpoolBooking & { carpool?: Carpool }) => {
    setActionLoading(true)
    await supabase.from('carpool_bookings').update({ status: 'cancelled' }).eq('id', booking.id)
    setActionLoading(false)
    load()
  }

  const selectedCarpool = carpools.find(c => c.id === bookingId)

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-forest mb-1">Carpooling</p>
          <h1 className="font-serif text-3xl sm:text-4xl text-ink">Share a trip</h1>
          <p className="mt-2 text-ink/60">Find a scheduled ride going your way, or post your own.</p>
        </div>
        <Link href="/dashboard/carpools/create" className="btn-primary self-start">
          <Plus size={18} /> Post a carpool
        </Link>
      </div>

      {message && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-line/70">
        <button onClick={() => setTab('browse')} className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${tab === 'browse' ? 'border-forest text-forest' : 'border-transparent text-ink/50 hover:text-ink'}`}>
          Find a carpool
        </button>
        <button onClick={() => setTab('mine')} className={`px-4 py-3 text-sm font-semibold border-b-2 -mb-px transition-colors ${tab === 'mine' ? 'border-forest text-forest' : 'border-transparent text-ink/50 hover:text-ink'}`}>
          My bookings <span className="ml-1 text-xs bg-mist text-ink/60 px-2 py-0.5 rounded-full">{myBookings.length}</span>
        </button>
      </div>

      {tab === 'browse' && (
        <>
          {/* Search */}
          <div className="relative max-w-xl">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
            <input className="input-field !pl-11" placeholder="Search by origin, destination, or driver..." value={q} onChange={e => setQ(e.target.value)} />
          </div>

          {loading ? (
            <div className="grid md:grid-cols-2 gap-5">
              {[1,2,3,4].map(i => <div key={i} className="h-48 bg-mist rounded-3xl animate-pulse" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-3xl border border-line/70 p-12 text-center">
              <div className="w-16 h-16 rounded-2xl bg-mist flex items-center justify-center mx-auto mb-4 text-ink/40"><Users size={28} /></div>
              <h3 className="font-serif text-2xl text-ink mb-2">No carpools found</h3>
              <p className="text-ink/60 mb-6 max-w-sm mx-auto">There are no scheduled carpools matching your search. Why not post one?</p>
              <Link href="/dashboard/carpools/create" className="btn-primary inline-flex"><Plus size={18} /> Post a carpool</Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-5">
              {filtered.map((c) => {
                const isMine = c.driver_id === userId
                const alreadyBooked = myBookings.some(b => b.carpool_id === c.id && b.status === 'confirmed')
                return (
                  <div key={c.id} className="bg-white rounded-3xl border border-line/70 p-6 shadow-soft hover:shadow-lift hover:-translate-y-0.5 transition-all duration-300">
                    <div className="flex items-start justify-between gap-4 mb-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-amber/20 flex items-center justify-center text-amber-900 font-bold text-sm">
                          {(c.driver?.full_name || 'D').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-ink">{c.driver?.full_name || 'Driver'}</p>
                          <p className="text-xs text-ink/50">Driver {isMine ? '(you)' : ''}</p>
                        </div>
                      </div>
                      <p className="font-serif text-2xl text-forest">{formatNaira(c.price_per_seat)}<span className="text-xs font-sans text-ink/45 ml-1">/seat</span></p>
                    </div>

                    <div className="space-y-2.5 mb-5">
                      <div className="flex gap-3 items-start">
                        <div className="mt-1 w-2 h-2 rounded-full bg-forest flex-shrink-0" />
                        <p className="text-sm text-ink"><span className="text-ink/45">From </span>{c.origin_address}</p>
                      </div>
                      <div className="flex gap-3 items-start">
                        <div className="mt-1 w-2 h-2 rounded-full bg-coral flex-shrink-0" />
                        <p className="text-sm text-ink"><span className="text-ink/45">To </span>{c.destination_address}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink/60 mb-5">
                      <span className="inline-flex items-center gap-1.5"><Clock size={14} /> {formatDateTime(c.departure_time)}</span>
                      <span className="inline-flex items-center gap-1.5"><Users size={14} /> {c.available_seats} of {c.total_seats} seats left</span>
                    </div>

                    {c.notes && <p className="text-xs text-ink/55 bg-mist/60 rounded-lg px-3 py-2 mb-5 line-clamp-2">{c.notes}</p>}

                    {isMine ? (
                      <span className="text-sm text-ink/50 italic">This is your trip</span>
                    ) : alreadyBooked ? (
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-emerald-700"><CheckCircle2 size={16} /> Booked</span>
                    ) : c.available_seats < 1 ? (
                      <span className="text-sm text-ink/50">Fully booked</span>
                    ) : (
                      <button onClick={() => openBooking(c)} className="btn-primary !py-2.5 !px-5 text-sm">
                        Book a seat <ArrowRight size={16} />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {tab === 'mine' && (
        <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-7">
          <h2 className="font-serif text-2xl text-ink mb-1">My bookings</h2>
          <p className="text-sm text-ink/55 mb-6">Carpools you&apos;ve reserved a seat in.</p>
          {myBookings.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-ink/55 mb-4">You haven&apos;t booked any carpools yet.</p>
              <button onClick={() => setTab('browse')} className="text-sm font-semibold text-forest hover:underline underline-offset-4">Browse available carpools</button>
            </div>
          ) : (
            <div className="divide-y divide-line/60">
              {myBookings.map((b) => (
                <div key={b.id} className="py-5 flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink">
                      {b.carpool ? `${b.carpool.origin_address} → ${b.carpool.destination_address}` : 'Carpool trip'}
                    </p>
                    <p className="text-xs text-ink/50 mt-1">
                      {b.carpool ? formatDateTime(b.carpool.departure_time) : formatDateTime(b.created_at)}
                      {' · '}{b.seats_booked} seat{b.seats_booked > 1 ? 's' : ''}
                      {' · '}{formatNaira(b.total_price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`pill ${rideStatusColor(b.status)}`}>{rideStatusLabel(b.status)}</span>
                    {b.status === 'confirmed' && (
                      <button onClick={() => cancelBooking(b)} disabled={actionLoading} className="text-xs font-medium text-red-600 hover:text-red-700">Cancel</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Booking modal */}
      {selectedCarpool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-lift">
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <h3 className="font-serif text-2xl text-ink">Book this carpool</h3>
                <p className="text-sm text-ink/60 mt-1">{selectedCarpool.origin_address} → {selectedCarpool.destination_address}</p>
              </div>
              <button onClick={() => setBookingId(null)} className="p-2 rounded-lg hover:bg-mist text-ink/50"><X size={20} /></button>
            </div>

            <div className="space-y-4 mb-6">
              <div className="flex justify-between text-sm"><span className="text-ink/60">Departure</span><span className="font-medium text-ink">{formatDateTime(selectedCarpool.departure_time)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-ink/60">Price per seat</span><span className="font-medium text-ink">{formatNaira(selectedCarpool.price_per_seat)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-ink/60">Seats available</span><span className="font-medium text-ink">{selectedCarpool.available_seats}</span></div>
              <div>
                <label className="input-label">Number of seats</label>
                <input type="number" min={1} max={selectedCarpool.available_seats} className="input-field" value={seatsToBook} onChange={e => setSeatsToBook(Math.max(1, Math.min(selectedCarpool.available_seats, parseInt(e.target.value) || 1)))} />
              </div>
              <div className="rounded-xl bg-mist/70 p-4 flex items-center justify-between">
                <span className="text-sm font-medium text-ink">Total</span>
                <span className="font-serif text-2xl text-forest">{formatNaira(seatsToBook * Number(selectedCarpool.price_per_seat))}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => confirmBooking(selectedCarpool)} disabled={actionLoading} className="btn-primary flex-1">
                {actionLoading ? 'Booking...' : 'Confirm booking'}
              </button>
              <button onClick={() => setBookingId(null)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
