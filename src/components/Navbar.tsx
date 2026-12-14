'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Menu, X, ArrowRight } from 'lucide-react'
import { Logo } from './Logo'

export function Navbar() {
  const [open, setOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-paper/85 backdrop-blur-md border-b border-line/60">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex items-center justify-between h-[72px]">
          <Logo />
          <nav className="hidden md:flex items-center gap-8">
            <a href="#how-it-works" className="text-[15px] text-ink/70 hover:text-forest transition-colors">How it works</a>
            <a href="#modes" className="text-[15px] text-ink/70 hover:text-forest transition-colors">Ride options</a>
            <a href="#features" className="text-[15px] text-ink/70 hover:text-forest transition-colors">Features</a>
          </nav>
          <div className="hidden md:flex items-center gap-3">
            <Link href="/auth/login" className="px-5 py-2.5 text-[15px] font-medium text-ink/80 hover:text-forest transition-colors">
              Log in
            </Link>
            <Link href="/auth/signup" className="inline-flex items-center gap-2 rounded-full bg-forest px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-moss transition-all">
              Get started <ArrowRight size={16} />
            </Link>
          </div>
          <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-ink/80" aria-label="Toggle menu">
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden border-t border-line/60 bg-paper px-5 py-5 space-y-1">
          <a href="#how-it-works" onClick={() => setOpen(false)} className="block py-3 text-[15px] text-ink/80">How it works</a>
          <a href="#modes" onClick={() => setOpen(false)} className="block py-3 text-[15px] text-ink/80">Ride options</a>
          <a href="#features" onClick={() => setOpen(false)} className="block py-3 text-[15px] text-ink/80">Features</a>
          <div className="pt-3 flex flex-col gap-3">
            <Link href="/auth/login" className="btn-secondary w-full justify-center">Log in</Link>
            <Link href="/auth/signup" className="btn-primary w-full justify-center">Get started <ArrowRight size={16} /></Link>
          </div>
        </div>
      )}
    </header>
  )
}
