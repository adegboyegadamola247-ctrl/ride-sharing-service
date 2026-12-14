'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Logo } from '@/components/Logo'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') || '/dashboard'
  const errorParam = searchParams.get('error')

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(errorParam || '')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    router.push(next)
    router.refresh()
  }

  return (
    <div className="w-full max-w-md">
      <div className="mb-10">
        <p className="text-sm font-semibold tracking-wide text-forest mb-3">Welcome back</p>
        <h1 className="font-serif text-4xl sm:text-5xl text-ink leading-tight">Log in to <span className="italic text-forest">Waka.</span></h1>
        <p className="mt-3 text-ink/65">Pick up where you left off — your rides are waiting.</p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div>
          <label className="input-label" htmlFor="email">Email address</label>
          <input id="email" type="email" required className="input-field" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div>
          <label className="input-label" htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={showPw ? 'text' : 'password'} required className="input-field pr-12" placeholder="Your password" value={password} onChange={e => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink/70 p-1" aria-label="Toggle password">
              {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full !mt-7">
          {loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={18} />
        </button>
      </form>

      <p className="mt-8 text-[15px] text-ink/65">
        Don&apos;t have an account?{' '}
        <Link href="/auth/signup" className="text-forest font-semibold hover:underline underline-offset-4">Create one</Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-paper grid lg:grid-cols-2">
      <div className="flex flex-col justify-between px-6 sm:px-10 lg:px-16 py-8">
        <Logo />
        <div className="flex-1 flex items-center py-10">
          <Suspense fallback={<div className="text-ink/50">Loading...</div>}>
            <LoginForm />
          </Suspense>
        </div>
        <p className="text-sm text-ink/40">&copy; {new Date().getFullYear()} Waka</p>
      </div>
      <div className="hidden lg:flex relative bg-forest grain items-end p-12 overflow-hidden">
        <div className="absolute inset-0">
          <svg viewBox="0 0 800 1000" className="w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
            <rect width="800" height="1000" fill="#0E3B2E"/>
            <circle cx="620" cy="180" r="260" fill="#1F5C45" opacity="0.5"/>
            <circle cx="100" cy="800" r="320" fill="#1A4A3A" opacity="0.6"/>
            <circle cx="680" cy="750" r="180" fill="#E8A44A" opacity="0.08"/>
            <path d="M-50 650 C 150 600, 250 450, 400 480 S 650 350, 850 400" stroke="#E8A44A" strokeWidth="3" fill="none" opacity="0.6"/>
            <path d="M-50 670 C 150 620, 250 470, 400 500 S 650 370, 850 420" stroke="#E8A44A" strokeWidth="1" fill="none" opacity="0.25"/>
            <circle cx="400" cy="480" r="10" fill="#E8A44A"/>
            <circle cx="400" cy="480" r="22" fill="#E8A44A" opacity="0.15"/>
            <circle cx="150" cy="600" r="7" fill="#F4C97A" opacity="0.8"/>
            <circle cx="680" cy="390" r="7" fill="#F4C97A" opacity="0.8"/>
            <g transform="translate(580,620)" opacity="0.15">
              <path d="M0 0 L120 0 L120 120 L0 120 Z" stroke="#FAF8F3" strokeWidth="1" fill="none"/>
              <path d="M60 0 L60 120 M0 60 L120 60" stroke="#FAF8F3" strokeWidth="1"/>
            </g>
            <g transform="translate(80,180)" opacity="0.12">
              <path d="M0 0 L160 0 L160 160 L0 160 Z" stroke="#FAF8F3" strokeWidth="1" fill="none"/>
              <path d="M40 0 L40 160 M80 0 L80 160 M120 0 L120 160 M0 40 L160 40 M0 80 L160 80 M0 120 L160 120" stroke="#FAF8F3" strokeWidth="0.5"/>
            </g>
          </svg>
        </div>
        <div className="relative max-w-md">
          <p className="font-serif text-4xl xl:text-5xl text-paper leading-[1.1]">
            Every good journey
            <span className="block text-amberLight italic">starts with a tap.</span>
          </p>
          <p className="mt-5 text-paper/65 leading-relaxed">
            On-demand rides and shared carpools, built for the way you actually move.
          </p>
        </div>
      </div>
    </div>
  )
}
