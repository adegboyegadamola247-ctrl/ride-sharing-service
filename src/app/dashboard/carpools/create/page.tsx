'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { ArrowLeft, ArrowRight, MapPin, Navigation, Calendar, Users, Banknote } from 'lucide-react'
import { formatNaira } from '@/lib/utils'

export default function CreateCarpoolPage() {
  const supabase = createClient()
  const router = useRouter()
  const [origin, setOrigin] = useState('')
  const [destination, setDestination] = useState('')
  const [departureTime, setDepartureTime] = useState('')
  const [totalSeats, setTotalSeats] = useState('3')
  const [pricePerSeat, setPricePerSeat] = useState('')
  const [notes, setNotes] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { setError('Please log in again.'); setLoading(false); return }

    const seats = parseInt(totalSeats) || 1
    const price = parseFloat(pricePerSeat) || 0

    // Ensure driver profile exists
    await supabase.from('driver_profiles').upsert({ user_id: user.id }, { onConflict: 'user_id' })
    await supabase.from('profiles').update({ is_driver: true }).eq('id', user.id)

    const { error } = await supabase.from('carpools').insert({
      driver_id: user.id,
      origin_address: origin,
      destination_address: destination,
      departure_time: new Date(departureTime).toISOString(),
      available_seats: seats,
      total_seats: seats,
      price_per_seat: price,
      notes: notes || null,
      status: 'scheduled',
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    router.push('/dashboard/carpools')
    router.refresh()
  }

  const minDateTime = new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16)

  return (
    <div className="max-w-3xl">
      <Link href="/dashboard/carpools" className="inline-flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-forest mb-6">
        <ArrowLeft size={16} /> Back to carpools
      </Link>

      <div className="mb-8">
        <p className="text-sm font-semibold text-forest mb-1">Carpooling</p>
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">Post a carpool trip</h1>
        <p className="mt-2 text-ink/60">Share your upcoming journey and let passengers book a seat.</p>
      </div>

      {error && <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-line/70 p-6 sm:p-8 shadow-soft space-y-6">
        <div>
          <label className="input-label">Departure location</label>
          <div className="relative">
            <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-forest" />
            <input className="input-field !pl-11" placeholder="e.g. Effurun Roundabout, Warri" value={origin} onChange={e => setOrigin(e.target.value)} required />
          </div>
        </div>

        <div>
          <label className="input-label">Destination</label>
          <div className="relative">
            <Navigation size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-coral" />
            <input className="input-field !pl-11" placeholder="e.g. Asaba Summit Junction, Asaba" value={destination} onChange={e => setDestination(e.target.value)} required />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="input-label">Departure date & time</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input type="datetime-local" className="input-field !pl-11" value={departureTime} min={minDateTime} onChange={e => setDepartureTime(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className="input-label">Available seats</label>
            <div className="relative">
              <Users size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input type="number" min="1" max="7" className="input-field !pl-11" value={totalSeats} onChange={e => setTotalSeats(e.target.value)} required />
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div>
            <label className="input-label">Price per seat (₦)</label>
            <div className="relative">
              <Banknote size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input type="number" min="0" step="50" className="input-field !pl-11" placeholder="e.g. 2500" value={pricePerSeat} onChange={e => setPricePerSeat(e.target.value)} required />
            </div>
          </div>
          <div>
            <label className="input-label">Notes for passengers (optional)</label>
            <input className="input-field" placeholder="e.g. AC available, no heavy luggage" value={notes} onChange={e => setNotes(e.target.value)} />
          </div>
        </div>

        {/* Preview */}
        <div className="rounded-2xl bg-mist/70 border border-line/60 p-5">
          <p className="text-xs font-semibold text-ink/45 uppercase tracking-wider mb-3">Trip preview</p>
          <p className="font-medium text-ink">{origin || 'Origin'} <span className="text-ink/35 mx-2">→</span> {destination || 'Destination'}</p>
          <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-sm text-ink/60">
            <span>{totalSeats || '0'} seat{parseInt(totalSeats) !== 1 ? 's' : ''}</span>
            <span>{pricePerSeat ? formatNaira(parseFloat(pricePerSeat)) : '₦0'} per seat</span>
            {departureTime && <span>{new Date(departureTime).toLocaleString('en-NG', { dateStyle: 'medium', timeStyle: 'short' })}</span>}
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Publishing...' : 'Publish carpool trip'} <ArrowRight size={18} />
          </button>
          <Link href="/dashboard/carpools" className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  )
}
