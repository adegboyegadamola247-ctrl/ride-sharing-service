'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Logo } from './Logo'
import {
  LayoutDashboard, Car, Navigation, Users, UserCircle, LogOut, Menu, X, PlusCircle, History, Shield
} from 'lucide-react'
import type { Profile } from '@/types'

const baseNavItems = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/rides', label: 'My Rides', icon: Navigation },
  { href: '/dashboard/carpools', label: 'Carpools', icon: Users },
  { href: '/dashboard/drive', label: 'Drive', icon: Car },
  { href: '/dashboard/history', label: 'History', icon: History },
  { href: '/dashboard/profile', label: 'Profile', icon: UserCircle },
]

export function DashboardShell({
  children,
  profile,
  email,
}: {
  children: React.ReactNode
  profile: Profile | null
  email: string
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const name = profile?.full_name || email?.split('@')[0] || 'User'
  const initial = name.charAt(0).toUpperCase()
  const navItems = profile?.is_admin
    ? [...baseNavItems, { href: '/admin', label: 'Admin', icon: Shield }]
    : baseNavItems

  const NavLinks = ({ onClick }: { onClick?: () => void }) => (
    <>
      {navItems.map((item) => {
        const active = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href))
        const Icon = item.icon
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onClick}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium transition-all ${
              active
                ? 'bg-forest text-white shadow-sm'
                : 'text-ink/70 hover:bg-mist hover:text-ink'
            }`}
          >
            <Icon size={19} />
            {item.label}
          </Link>
        )
      })}
    </>
  )

  return (
    <div className="min-h-screen bg-[#F6F7F4]">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-paper/90 backdrop-blur border-b border-line/60 px-4 h-16 flex items-center justify-between">
        <Logo />
        <button onClick={() => setOpen(!open)} className="p-2 text-ink/80" aria-label="Menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="lg:hidden fixed inset-0 top-16 z-30 bg-paper border-t border-line/60 p-4 flex flex-col">
          <nav className="flex flex-col gap-1">
            <NavLinks onClick={() => setOpen(false)} />
          </nav>
          <div className="mt-auto pt-6 border-t border-line/60">
            <div className="flex items-center gap-3 px-4 py-3 mb-2">
              <div className="w-9 h-9 rounded-full bg-amber/20 text-amber-900 flex items-center justify-center font-semibold text-sm">{initial}</div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">{name}</p>
                <p className="text-xs text-ink/50 truncate">{email}</p>
              </div>
            </div>
            <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-[15px] font-medium text-red-700 hover:bg-red-50 transition-colors">
              <LogOut size={19} /> Sign out
            </button>
          </div>
        </div>
      )}

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex lg:flex-col lg:w-[280px] lg:fixed lg:inset-y-0 bg-paper border-r border-line/60">
          <div className="px-7 h-20 flex items-center border-b border-line/60">
            <Logo />
          </div>
          <div className="flex-1 px-4 py-6 overflow-y-auto">
            <p className="px-4 text-[11px] font-semibold tracking-widest text-ink/40 uppercase mb-3">Menu</p>
            <nav className="flex flex-col gap-1">
              <NavLinks />
            </nav>

            <div className="mt-8 mx-2 rounded-2xl bg-forest p-5 text-white relative overflow-hidden">
              <div className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10" />
              <p className="font-serif text-xl leading-snug mb-1 relative">Need a ride?</p>
              <p className="text-sm text-white/70 mb-4 relative">Book in seconds.</p>
              <Link href="/dashboard/rides?new=1" className="relative inline-flex items-center gap-2 text-sm font-semibold text-amberLight hover:text-amber transition-colors">
                <PlusCircle size={16} /> Request a ride
              </Link>
            </div>
          </div>
          <div className="p-4 border-t border-line/60">
            <div className="flex items-center gap-3 px-3 py-3 mb-1">
              <div className="w-10 h-10 rounded-full bg-amber/20 text-amber-900 flex items-center justify-center font-semibold">{initial}</div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-ink truncate">{name}</p>
                <p className="text-xs text-ink/50 truncate">{email}</p>
              </div>
            </div>
            <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-ink/60 hover:bg-red-50 hover:text-red-700 transition-colors">
              <LogOut size={17} /> Sign out
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 lg:ml-[280px] min-w-0">
          <div className="p-4 sm:p-6 lg:p-10 max-w-7xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
