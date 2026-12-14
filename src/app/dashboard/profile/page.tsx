'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { User, Phone, Mail, Car, Save, Shield } from 'lucide-react'
import type { Profile, DriverProfile } from '@/types'

export default function ProfilePage() {
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [email, setEmail] = useState('')
  const [, setProfile] = useState<Profile | null>(null)
  const [, setDriverProfile] = useState<DriverProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{type:'success'|'error', text:string}|null>(null)

  // form fields
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [isDriver, setIsDriver] = useState(false)
  const [vehicleMake, setVehicleMake] = useState('')
  const [vehicleModel, setVehicleModel] = useState('')
  const [vehicleColor, setVehicleColor] = useState('')
  const [plateNumber, setPlateNumber] = useState('')
  const [seats, setSeats] = useState('4')

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      setUserId(user.id)
      setEmail(user.email || '')

      const [pRes, dRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).single(),
        supabase.from('driver_profiles').select('*').eq('user_id', user.id).single(),
      ])

      const p = pRes.data as Profile | null
      const d = dRes.data as DriverProfile | null
      setProfile(p)
      setDriverProfile(d)
      setFullName(p?.full_name || '')
      setPhone(p?.phone || '')
      setIsDriver(p?.is_driver || false)
      setVehicleMake(d?.vehicle_make || '')
      setVehicleModel(d?.vehicle_model || '')
      setVehicleColor(d?.vehicle_color || '')
      setPlateNumber(d?.plate_number || '')
      setSeats(String(d?.seats_available || 4))
      setLoading(false)
    }
    load()
  }, [])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userId) return
    setSaving(true)
    setMessage(null)

    const { error: pErr } = await supabase.from('profiles').update({
      full_name: fullName,
      phone,
      is_driver: isDriver,
      is_rider: true,
    }).eq('id', userId)

    if (pErr) {
      setMessage({ type: 'error', text: pErr.message })
      setSaving(false)
      return
    }

    if (isDriver) {
      const { error: dErr } = await supabase.from('driver_profiles').upsert({
        user_id: userId,
        vehicle_make: vehicleMake,
        vehicle_model: vehicleModel,
        vehicle_color: vehicleColor,
        plate_number: plateNumber,
        seats_available: parseInt(seats) || 4,
      }, { onConflict: 'user_id' })
      if (dErr) {
        setMessage({ type: 'error', text: dErr.message })
        setSaving(false)
        return
      }
    }

    setMessage({ type: 'success', text: 'Profile saved successfully.' })
    setSaving(false)
  }

  if (loading) {
    return <div className="py-20 text-center text-ink/50">Loading profile...</div>
  }

  const initial = (fullName || email || 'U').charAt(0).toUpperCase()

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <p className="text-sm font-semibold text-forest mb-1">Account</p>
        <h1 className="font-serif text-3xl sm:text-4xl text-ink">Your profile</h1>
        <p className="mt-2 text-ink/60">Manage your personal details and driver information.</p>
      </div>

      {message && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${message.type === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={save} className="space-y-6">
        {/* Personal info */}
        <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-8 shadow-soft">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-16 h-16 rounded-full bg-amber/20 text-amber-900 flex items-center justify-center font-serif text-2xl">
              {initial}
            </div>
            <div>
              <p className="font-semibold text-ink text-lg">{fullName || 'Your name'}</p>
              <p className="text-sm text-ink/55">{email}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="input-label">Full name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input className="input-field !pl-11" value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Your full name" />
              </div>
            </div>
            <div>
              <label className="input-label">Phone number</label>
              <div className="relative">
                <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input className="input-field !pl-11" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+234..." />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="input-label">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/35" />
                <input className="input-field !pl-11 bg-mist/40 text-ink/60" value={email} disabled readOnly />
              </div>
              <p className="text-xs text-ink/45 mt-1.5">Email is managed by your account authentication.</p>
            </div>
          </div>
        </div>

        {/* Driver settings */}
        <div className="bg-white rounded-3xl border border-line/70 p-6 sm:p-8 shadow-soft">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-mist flex items-center justify-center text-forest flex-shrink-0">
                <Car size={22} />
              </div>
              <div>
                <h2 className="font-serif text-xl text-ink">Driver mode</h2>
                <p className="text-sm text-ink/60 mt-1">Enable this if you want to offer rides or post carpools.</p>
              </div>
            </div>
            <button type="button" onClick={() => setIsDriver(!isDriver)} className={`relative w-14 h-8 rounded-full transition-colors flex-shrink-0 ${isDriver ? 'bg-forest' : 'bg-line'}`} aria-label="Toggle driver mode">
              <span className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${isDriver ? 'translate-x-6' : ''}`} />
            </button>
          </div>

          {isDriver && (
            <div className="grid sm:grid-cols-2 gap-5 pt-4 border-t border-line/60">
              <div>
                <label className="input-label">Vehicle make</label>
                <input className="input-field" placeholder="e.g. Toyota" value={vehicleMake} onChange={e => setVehicleMake(e.target.value)} />
              </div>
              <div>
                <label className="input-label">Vehicle model</label>
                <input className="input-field" placeholder="e.g. Corolla" value={vehicleModel} onChange={e => setVehicleModel(e.target.value)} />
              </div>
              <div>
                <label className="input-label">Vehicle color</label>
                <input className="input-field" placeholder="e.g. Silver" value={vehicleColor} onChange={e => setVehicleColor(e.target.value)} />
              </div>
              <div>
                <label className="input-label">Plate number</label>
                <input className="input-field" placeholder="e.g. ABC-123XY" value={plateNumber} onChange={e => setPlateNumber(e.target.value)} />
              </div>
              <div>
                <label className="input-label">Default seats available</label>
                <input type="number" min="1" max="8" className="input-field" value={seats} onChange={e => setSeats(e.target.value)} />
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={saving} className="btn-primary">
            <Save size={18} /> {saving ? 'Saving...' : 'Save changes'}
          </button>
          <p className="text-xs text-ink/45 flex items-center gap-1.5"><Shield size={13} /> Your data is stored securely.</p>
        </div>
      </form>
    </div>
  )
}
