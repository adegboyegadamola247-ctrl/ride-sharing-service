'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/Logo'
import { ArrowRight, Eye, EyeOff, User, Car } from 'lucide-react'

function SignupForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const defaultRole = searchParams.get('role') === 'driver' ? 'driver' : 'rider'

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'rider' | 'driver'>(defaultRole)
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          role: role,
        },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    // If autoconfirm is on, session exists immediately
    if (data.session) {
      // Update profile with role flags
      await supabase.from('profiles').update({
        full_name: fullName,
        phone: phone,
        is_driver: role === 'driver',
        is_rider: true,
      }).eq('id', data.user?.id)

      if (role === 'driver' && data.user) {
        await supabase.from('driver_profiles').upsert({ user_id: data.user.id, is_online: false, is_available: true }, { onConflict: 'user_id' })
      }

      router.push('/dashboard')
      router.refresh()
      return
    }

    // Email confirmation required
    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="w-full max-w-md">
        <div className="w-14 h-14 rounded-2xl bg-forest/10 flex items-center justify-center mb-6">
          <svg className="w-7 h-7 text-forest" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h1 className="font-serif text-4xl text-ink leading-tight mb-3">Check your email</h1>
        <p className="text-ink/70 leading-relaxed mb-6">
          We sent a confirmation link to <span className="font-medium text-ink">{email}</span>. Click the link to activate your account and start riding.
        </p>
        <Link href="/auth/login" className="btn-primary inline-flex">Go to login <ArrowRight size={18} /></Link>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <p className="text-sm font-semibold tracking-wide text-forest mb-3">Join Waka</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">Let&apos;s get you <span className="italic text-forest">moving.</span></h1>
        <p className="mt-3 text-ink/65">Create an account to request rides or share your trips.</p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSignup} className="space-y-4">
        <div>
          <label className="input-label">I want to</label>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setRole('rider')}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${role === 'rider' ? 'border-forest bg-forest/5 ring-2 ring-forest/10' : 'border-line bg-white hover:border-ink/25'}`}>
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${role === 'rider' ? 'bg-forest text-white' : 'bg-mist text-ink/60'}`}><User size={18} /></span>
              <span>
                <span className="block text-sm font-semibold text-ink">Ride</span>
                <span className="block text-[11px] text-ink/50">Book rides & carpools</span>
              </span>
            </button>
            <button type="button" onClick={() => setRole('driver')}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition-all ${role === 'driver' ? 'border-forest bg-forest/5 ring-2 ring-forest/10' : 'border-line bg-white hover:border-ink/25'}`}>
              <span className={`w-9 h-9 rounded-lg flex items-center justify-center ${role === 'driver' ? 'bg-forest text-white' : 'bg-mist text-ink/60'}`}><Car size={18} /></span>
              <span>
                <span className="block text-sm font-semibold text-ink">Drive</span>
                <span className="block text-[11px] text-ink/50">Offer rides & earn</span>
              </span>
            </button>
          </div>
        </div>

        <div>
          <label className="input-label" htmlFor="fullName">Full name</label>
          <input id="fullName" type="text" required className="input-field" placeholder="e.g. Amaka Okafor" value={fullName} onChange={e => setFullName(e.target.value)} />
        </div>
        <div>
          <label className="input-label" htmlFor="email">Email address</label>
          <input id="email" type="email" required className="input-field" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="input-label" htmlFor="phone">Phone number</label>
          <input id="phone" type="tel" className="input-field" placeholder="+234..." value={phone} onChange={e => setPhone(e.target.value)} />
        </div>
        <div>
          <label className="input-label" htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={showPw ? 'text' : 'password'} required minLength={6} className="input-field pr-12" placeholder="At least 6 characters" value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink/70 p-1" aria-label="Toggle password">
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full !mt-6">
          {loading ? 'Creating account...' : 'Create account'} <ArrowRight size={18} />
        </button>
      </form>

      <p className="mt-8 text-[15px] text-ink/65">
        Already have an account?{' '}
        <Link href="/auth/login" className="text-forest font-semibold hover:underline underline-offset-4">Log in</Link>
      </p>
    </div>
  )
}

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-paper grid lg:grid-cols-2">
      <div className="flex flex-col justify-between px-6 sm:px-10 lg:px-16 py-8">
        <Logo />
        <div className="flex-1 flex items-center py-10">
          <Suspense fallback={<div className="text-ink/50">Loading...</div>}>
            <SignupForm />
          </Suspense>
        </div>
        <p className="text-sm text-ink/40">&copy; {new Date().getFullYear()} Waka</p>
      </div>
      <div className="hidden lg:flex relative bg-[#F0E7D8] items-end p-12 overflow-hidden border-l border-line/60">
        <div className="absolute inset-0">
          <svg viewBox="0 0 800 1000" className="w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            <rect width="800" height="1000" fill="#F0E7D8"/>
            <circle cx="650" cy="200" r="280" fill="#E8DCC8" />
            <circle cx="120" cy="820" r="300" fill="#E6D9C5" />
            <path d="M100 150 L700 150 L700 420 L100 420 Z" fill="none" stroke="#D4C9B5" strokeWidth="1"/>
            <path d="M100 520 L700 520 L700 850 L100 850 Z" fill="none" stroke="#D4C9B5" strokeWidth="1"/>
            {/* decorative route */}
            <path d="M200 750 C 200 600, 500 650, 500 500 S 350 300, 550 220" stroke="#0E3B2E" strokeWidth="4" fill="none" strokeLinecap="round"/>
            <path d="M200 750 C 200 600, 500 650, 500 500 S 350 300, 550 220" stroke="#E8A44A" strokeWidth="10" fill="none" strokeLinecap="round" opacity="0.2"/>
            <circle cx="200" cy="750" r="14" fill="#0E3B2E"/>
            <circle cx="200" cy="750" r="6" fill="#F4C97A"/>
            <g transform="translate(550,220)">
              <path d="M0-22C-9-22-17-14-17-5C-17 8 0 24 0 24C0 24 17 8 17-5C17-14 9-22 0-22Z" fill="#E86F56"/>
              <circle cy="-5" r="6" fill="#F0E7D8"/>
            </g>
            {/* small cards */}
            <g transform="translate(420,560)">
              <rect x="0" y="0" width="220" height="90" rx="16" fill="white" stroke="#DDD3C2"/>
              <circle cx="36" cy="45" r="20" fill="#EAF2EC"/>
              <path d="M28 45 L34 51 L46 39" stroke="#0E3B2E" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
              <text x="68" y="40" fontFamily="DM Sans, sans-serif" fontSize="13" fontWeight="600" fill="#1A1C19">Ride confirmed</text>
              <text x="68" y="58" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#6B6F68">Driver is 3 mins away</text>
            </g>
            <g transform="translate(80,320)">
              <rect x="0" y="0" width="200" height="72" rx="16" fill="#0E3B2E"/>
              <text x="24" y="32" fontFamily="DM Sans, sans-serif" fontSize="11" fill="#F4C97A" letterSpacing="1">CARPOOL</text>
              <text x="24" y="54" fontFamily="DM Sans, sans-serif" fontSize="15" fontWeight="600" fill="#FAF8F3">Warri → Asaba</text>
              <text x="160" y="48" fontFamily="Instrument Serif, Georgia, serif" fontSize="20" fill="#F4C97A">₦2,500</text>
            </g>
          </svg>
        </div>
        <div className="relative max-w-md">
          <p className="font-serif text-4xl xl:text-5xl text-ink leading-[1.1]">
            One account.
            <span className="block text-forest italic">Endless destinations.</span>
          </p>
          <p className="mt-5 text-ink/65 leading-relaxed">
            Ride solo when you need to, share when you want to. Waka gives you both.
          </p>
        </div>
      </div>
    </div>
  )
}
