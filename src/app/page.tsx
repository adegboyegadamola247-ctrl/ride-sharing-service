import Link from 'next/link'
import { ArrowRight, MapPin, Users, Clock, Shield, Star, Route, Car, Sparkles, ChevronRight, Navigation, Wallet, MessageCircle } from 'lucide-react'
import { Navbar } from '@/components/Navbar'
import { Logo } from '@/components/Logo'

function HeroIllustration() {
  return (
    <div className="relative w-full h-full min-h-[420px] lg:min-h-[560px]">
      {/* Map-like background */}
      <div className="absolute inset-0 rounded-[2rem] bg-[#E7EFE8] overflow-hidden border border-forest/10">
        <svg viewBox="0 0 800 700" className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
              <path d="M 80 0 L 0 0 0 80" fill="none" stroke="#C9D8CC" strokeWidth="1"/>
            </pattern>
            <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#D6E2D8" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="800" height="700" fill="#E7EFE8"/>
          <rect width="800" height="700" fill="url(#grid2)"/>
          <rect width="800" height="700" fill="url(#grid)"/>
          {/* blocks / parks */}
          <rect x="40" y="60" width="160" height="120" rx="8" fill="#D7E6D9" />
          <rect x="520" y="80" width="220" height="160" rx="8" fill="#D7E6D9" />
          <rect x="80" y="420" width="200" height="180" rx="8" fill="#D7E6D9" />
          <rect x="560" y="460" width="180" height="140" rx="8" fill="#D7E6D9" />
          <rect x="300" y="260" width="140" height="100" rx="8" fill="#DCEADF" />
          {/* roads */}
          <path d="M0 220 L800 220" stroke="#F7F5EF" strokeWidth="28"/>
          <path d="M0 380 L800 380" stroke="#F7F5EF" strokeWidth="22"/>
          <path d="M0 560 L800 560" stroke="#F7F5EF" strokeWidth="18"/>
          <path d="M260 0 L260 700" stroke="#F7F5EF" strokeWidth="24"/>
          <path d="M500 0 L500 700" stroke="#F7F5EF" strokeWidth="28"/>
          <path d="M680 0 L680 700" stroke="#F7F5EF" strokeWidth="18"/>
          {/* road center lines */}
          <path d="M0 220 L800 220" stroke="#ECDDBF" strokeWidth="1.5" strokeDasharray="10 8"/>
          <path d="M500 0 L500 700" stroke="#ECDDBF" strokeWidth="1.5" strokeDasharray="10 8"/>
          {/* route A - amber */}
          <path d="M130 620 L130 380 L500 380 L500 160 L660 160" stroke="#E8A44A" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
          <path d="M130 620 L130 380 L500 380 L500 160 L660 160" stroke="#F6D9A8" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.5"/>
          {/* route B - green */}
          <path d="M260 520 L260 220 L620 220 L620 480" stroke="#1F5C45" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray="12 10" opacity="0.7"/>
          {/* pickup pin */}
          <g transform="translate(130,620)">
            <circle r="18" fill="#0E3B2E"/>
            <circle r="7" fill="#F4C97A"/>
            <circle r="28" fill="#0E3B2E" opacity="0.1"/>
          </g>
          {/* dropoff pin */}
          <g transform="translate(660,160)">
            <path d="M0-26C-11-26-20-17-20-6C-20 10 0 28 0 28C0 28 20 10 20-6C20-17 11-26 0-26Z" fill="#E86F56"/>
            <circle cy="-6" r="7" fill="#FAF8F3"/>
          </g>
          {/* mid car dot */}
          <g transform="translate(500,320)">
            <circle r="14" fill="#FAF8F3" stroke="#0E3B2E" strokeWidth="3"/>
            <path d="M-5 1 L-3 -4 L3 -4 L5 1 Z M-5 1 L5 1 L5 4 L-5 4 Z" fill="#0E3B2E"/>
          </g>
          {/* carpool dots */}
          <g transform="translate(260,340)">
            <circle r="11" fill="#FAF8F3" stroke="#1F5C45" strokeWidth="2.5"/>
            <circle r="3" fill="#1F5C45"/>
          </g>
          <g transform="translate(620,350)">
            <circle r="11" fill="#FAF8F3" stroke="#1F5C45" strokeWidth="2.5"/>
            <circle r="3" fill="#1F5C45"/>
          </g>
          {/* labels */}
          <g transform="translate(150,590)">
            <rect x="0" y="0" width="86" height="30" rx="15" fill="#FAF8F3" stroke="#D9DDD5"/>
            <text x="43" y="20" fontFamily="DM Sans, sans-serif" fontSize="12" fontWeight="600" fill="#1A1C19" textAnchor="middle">Pickup</text>
          </g>
          <g transform="translate(590,90)">
            <rect x="0" y="0" width="96" height="30" rx="15" fill="#FAF8F3" stroke="#D9DDD5"/>
            <text x="48" y="20" fontFamily="DM Sans, sans-serif" fontSize="12" fontWeight="600" fill="#1A1C19" textAnchor="middle">Destination</text>
          </g>
        </svg>

        {/* Floating UI card - ride request */}
        <div className="absolute left-4 sm:left-8 top-6 sm:top-10 bg-white/95 backdrop-blur rounded-2xl shadow-lift border border-line/60 p-4 sm:p-5 w-[260px] sm:w-[290px] animate-fadeUp">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold tracking-wide text-ink/50 uppercase">Your ride</span>
            <span className="pill bg-emerald-100 text-emerald-800 border-emerald-200">Driver en route</span>
          </div>
          <div className="space-y-3">
            <div className="flex gap-3 items-start">
              <div className="mt-1 w-2.5 h-2.5 rounded-full bg-forest ring-4 ring-forest/10 flex-shrink-0" />
              <div>
                <p className="text-[11px] text-ink/45 uppercase tracking-wide">Pickup</p>
                <p className="text-sm font-medium text-ink leading-snug">Airport Road, Warri</p>
              </div>
            </div>
            <div className="ml-[4px] w-px h-4 bg-line" />
            <div className="flex gap-3 items-start">
              <div className="mt-1 w-2.5 h-2.5 rounded-full bg-coral ring-4 ring-coral/10 flex-shrink-0" />
              <div>
                <p className="text-[11px] text-ink/45 uppercase tracking-wide">Drop-off</p>
                <p className="text-sm font-medium text-ink leading-snug">PTI Junction, Effurun</p>
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-line/70 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-amber/20 flex items-center justify-center text-amber-800 font-bold text-sm">D</div>
              <div>
                <p className="text-sm font-semibold text-ink">David O.</p>
                <p className="text-[11px] text-ink/50">Toyota Corolla · ABC-234</p>
              </div>
            </div>
            <p className="font-serif text-lg text-forest">₦1,800</p>
          </div>
        </div>

        {/* Floating card - carpool */}
        <div className="absolute right-4 sm:right-6 bottom-6 sm:bottom-10 bg-forest text-white rounded-2xl shadow-lift p-4 sm:p-5 w-[240px] sm:w-[270px] animate-fadeUp" style={{animationDelay: '0.25s'}}>
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-full bg-amber/20 flex items-center justify-center">
              <Users size={16} className="text-amberLight" />
            </div>
            <div>
              <p className="text-sm font-semibold">Carpool to Asaba</p>
              <p className="text-[11px] text-white/60">Tomorrow · 7:30 AM</p>
            </div>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-[11px] text-white/60 mb-1">3 seats left</p>
              <div className="flex -space-x-1.5">
                {[0,1,2].map(i => (
                  <div key={i} className="w-6 h-6 rounded-full border-2 border-forest bg-amber/30" />
                ))}
                <div className="w-6 h-6 rounded-full border-2 border-forest bg-white/10 flex items-center justify-center text-[9px] text-white/70">+2</div>
              </div>
            </div>
            <div className="text-right">
              <p className="font-serif text-xl text-amberLight">₦2,500</p>
              <p className="text-[10px] text-white/50">per seat</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      {/* HERO */}
      <section className="relative pt-[72px] overflow-hidden">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-10 sm:pt-16 lg:pt-20 pb-8 lg:pb-16">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-8 items-end">
            <div className="max-w-2xl stagger">
              <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-forest mb-6">
                <span className="w-8 h-px bg-amber" />
                The smarter way to move
              </p>
              <h1 className="font-serif text-[46px] sm:text-[60px] lg:text-[74px] leading-[0.95] tracking-tight text-ink text-balance">
                Go together.
                <span className="block text-forest italic">Pay less.</span>
              </h1>
              <p className="mt-7 text-[17px] sm:text-lg text-ink/70 leading-relaxed max-w-xl">
                Waka connects riders and drivers for <span className="text-ink font-medium">on-demand rides</span> and <span className="text-ink font-medium">scheduled carpools</span> — one platform, two ways to share the road. Built for everyday journeys.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link href="/auth/signup?role=rider" className="btn-primary">
                  Request a ride <ArrowRight size={18} />
                </Link>
                <Link href="/auth/signup?role=driver" className="btn-secondary">
                  Offer a ride
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-ink/65">
                <div className="flex items-center gap-2">
                  <Shield size={16} className="text-forest" />
                  <span>Verified drivers</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wallet size={16} className="text-forest" />
                  <span>Fair, upfront pricing</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-forest" />
                  <span>Ride solo or share</span>
                </div>
              </div>
            </div>
            <div className="relative lg:pl-4">
              <HeroIllustration />
            </div>
          </div>
        </div>

        {/* Stats ribbon */}
        <div className="border-y border-line/70 bg-white/60">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { value: '2-in-1', label: 'Ride-hailing & carpooling' },
              { value: 'Real-time', label: 'Live trip status updates' },
              { value: '₦', label: 'Transparent fare estimates' },
              { value: '★ 5.0', label: 'Community-rated drivers' },
            ].map((s) => (
              <div key={s.label} className="flex items-baseline gap-3">
                <span className="font-serif text-2xl sm:text-3xl text-forest">{s.value}</span>
                <span className="text-sm text-ink/60 leading-snug">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-forest mb-5">
              <span className="w-8 h-px bg-amber" />
              How it works
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.05] tracking-tight text-ink text-balance">
              From where you are
              <span className="text-forest italic"> to where you’re going.</span>
            </h2>
            <p className="mt-5 text-lg text-ink/65 leading-relaxed">
              Whether you need a ride right now or want to share a trip later, Waka makes it simple.
            </p>
          </div>

          <div className="mt-14 grid md:grid-cols-3 gap-6">
            {[
              {
                step: '01',
                icon: MapPin,
                title: 'Set your route',
                desc: 'Enter your pickup and destination. Request an instant ride or find a scheduled carpool going your way.',
                color: 'bg-amber/15 text-amber-800',
              },
              {
                step: '02',
                icon: Car,
                title: 'Match & go',
                desc: 'Get matched with a verified driver nearby, or book a seat in a carpool. See your fare upfront before you commit.',
                color: 'bg-forest/10 text-forest',
              },
              {
                step: '03',
                icon: Star,
                title: 'Ride & rate',
                desc: 'Track your trip in real time, arrive safely, and rate your experience. Good rides build a trusted community.',
                color: 'bg-coral/10 text-coral',
              },
            ].map((item) => (
              <div key={item.step} className="group relative bg-white rounded-3xl border border-line/70 p-8 shadow-soft hover:shadow-lift hover:-translate-y-1 transition-all duration-300">
                <div className="flex items-start justify-between mb-8">
                  <div className={`w-14 h-14 rounded-2xl ${item.color} flex items-center justify-center`}>
                    <item.icon size={26} />
                  </div>
                  <span className="font-serif text-4xl text-line group-hover:text-amber/40 transition-colors">{item.step}</span>
                </div>
                <h3 className="font-serif text-2xl text-ink mb-3">{item.title}</h3>
                <p className="text-[15px] text-ink/65 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TWO MODES */}
      <section id="modes" className="py-20 sm:py-28 bg-forest text-paper grain overflow-hidden">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-amberLight mb-5">
                <span className="w-8 h-px bg-amber" />
                Two ways to ride
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.05] tracking-tight text-balance">
                One app.
                <span className="block text-amberLight italic">Every kind of trip.</span>
              </h2>
              <p className="mt-6 text-lg text-paper/75 leading-relaxed max-w-xl">
                Waka is built for real life. Need to leave now? Hail a ride. Planning ahead? Share a carpool. You choose what fits your journey — and your budget.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/auth/signup" className="btn-amber">
                  Start riding <ArrowRight size={18} />
                </Link>
              </div>
            </div>

            <div className="space-y-5">
              {/* Ride-hailing card */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-3xl p-7 sm:p-8 hover:bg-white/[0.14] transition-colors">
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-amber flex items-center justify-center flex-shrink-0">
                    <Navigation size={26} className="text-ink" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-serif text-2xl text-paper">Ride-hailing</h3>
                      <span className="text-[11px] font-semibold uppercase tracking-wider bg-amber/20 text-amberLight px-2.5 py-1 rounded-full">On-demand</span>
                    </div>
                    <p className="text-paper/70 leading-relaxed mb-5">
                      Request a ride right now. A nearby driver accepts, picks you up, and gets you there — with live status tracking from request to drop-off.
                    </p>
                    <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-paper/80">
                      {['Instant ride requests', 'Live driver matching', 'Trip status tracking', 'Upfront fare estimate'].map(f => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Carpooling card */}
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-3xl p-7 sm:p-8 hover:bg-white/[0.14] transition-colors">
                <div className="flex items-start gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-paper/15 flex items-center justify-center flex-shrink-0">
                    <Users size={26} className="text-amberLight" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-serif text-2xl text-paper">Carpooling</h3>
                      <span className="text-[11px] font-semibold uppercase tracking-wider bg-white/10 text-paper/80 px-2.5 py-1 rounded-full">Scheduled</span>
                    </div>
                    <p className="text-paper/70 leading-relaxed mb-5">
                      Driving somewhere? Post your trip and fill empty seats. Heading the same way? Book a seat and split the cost. Better for your wallet and the planet.
                    </p>
                    <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-paper/80">
                      {['Post & discover trips', 'Book seats in advance', 'Split costs fairly', 'Reduce your footprint'].map(f => (
                        <li key={f} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amberLight flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-forest mb-5">
              <span className="w-8 h-px bg-amber" />
              Why Waka
              <span className="w-8 h-px bg-amber" />
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.05] tracking-tight text-ink text-balance">
              Built around trust,
              <span className="text-forest italic"> not just transport.</span>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: 'Verified profiles', desc: 'Driver and rider profiles with vehicle details, so you know who you’re riding with.' },
              { icon: Clock, title: 'Real-time updates', desc: 'Track your ride status live — from request to pickup to arrival. No guessing.' },
              { icon: Wallet, title: 'Fair pricing', desc: 'See your fare estimate before you book. Carpool seats show the price per seat upfront.' },
              { icon: Route, title: 'Smart route view', desc: 'Visualize pickup and drop-off on a map so everyone is on the same page.' },
              { icon: Star, title: 'Ratings & reviews', desc: 'Two-way ratings build accountability and help great drivers and riders stand out.' },
              { icon: MessageCircle, title: 'Trip clarity', desc: 'Clear trip details, statuses, and history — everything you need in one place.' },
            ].map((f) => (
              <div key={f.title} className="p-7 rounded-3xl border border-line/70 bg-white/50 hover:bg-white hover:shadow-soft transition-all duration-300">
                <div className="w-12 h-12 rounded-2xl bg-mist flex items-center justify-center text-forest mb-5">
                  <f.icon size={22} />
                </div>
                <h3 className="font-semibold text-lg text-ink mb-2">{f.title}</h3>
                <p className="text-[15px] text-ink/65 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOR DRIVERS / RIDERS SPLIT */}
      <section className="py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="relative rounded-[2rem] bg-[#F0E7D8] p-8 sm:p-10 overflow-hidden min-h-[320px] flex flex-col justify-between border border-amber/20">
              <div className="absolute -right-10 -bottom-10 w-56 h-56 rounded-full bg-amber/20" />
              <div className="absolute right-10 top-10 w-24 h-24 rounded-full bg-amber/15" />
              <div className="relative">
                <p className="text-sm font-semibold text-amber-800/80 mb-3 tracking-wide">For riders</p>
                <h3 className="font-serif text-3xl sm:text-4xl text-ink leading-tight max-w-sm">
                  Get where you’re going, <span className="italic text-forest">your way.</span>
                </h3>
                <p className="mt-4 text-ink/70 max-w-sm leading-relaxed">
                  Book an instant ride or grab a carpool seat. Save money, save time, and travel with confidence.
                </p>
              </div>
              <Link href="/auth/signup?role=rider" className="relative mt-8 inline-flex items-center gap-2 font-semibold text-forest group">
                Find a ride <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="relative rounded-[2rem] bg-forest p-8 sm:p-10 overflow-hidden min-h-[320px] flex flex-col justify-between">
              <div className="absolute -right-8 -top-8 w-48 h-48 rounded-full bg-white/5" />
              <div className="absolute right-16 bottom-8 w-32 h-32 rounded-full border border-white/10" />
              <div className="relative">
                <p className="text-sm font-semibold text-amberLight/90 mb-3 tracking-wide">For drivers</p>
                <h3 className="font-serif text-3xl sm:text-4xl text-paper leading-tight max-w-sm">
                  Turn empty seats into <span className="italic text-amberLight">earnings.</span>
                </h3>
                <p className="mt-4 text-paper/70 max-w-sm leading-relaxed">
                  Accept ride requests or post your planned trips. You decide when you drive and how you earn.
                </p>
              </div>
              <Link href="/auth/signup?role=driver" className="relative mt-8 inline-flex items-center gap-2 font-semibold text-amberLight group">
                Start driving <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="relative rounded-[2.5rem] bg-[#1A1C19] text-paper px-8 sm:px-14 py-14 sm:py-20 overflow-hidden">
            <div className="absolute top-0 right-0 w-[420px] h-[420px] rounded-full bg-amber/10 blur-3xl -translate-y-1/3 translate-x-1/4" />
            <div className="absolute bottom-0 left-20 w-[300px] h-[300px] rounded-full bg-forest/60 blur-3xl translate-y-1/3" />
            <div className="relative max-w-3xl">
              <p className="inline-flex items-center gap-2 text-sm font-semibold tracking-wide text-amberLight mb-5">
                <Sparkles size={16} />
                Ready when you are
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.02] tracking-tight text-balance">
                Your next ride is
                <span className="text-amberLight italic"> one tap away.</span>
              </h2>
              <p className="mt-6 text-lg text-paper/70 leading-relaxed max-w-2xl">
                Join Waka today — request a ride, share a trip, and move through your city with people heading the same way.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link href="/auth/signup" className="btn-amber">
                  Create your account <ArrowRight size={18} />
                </Link>
                <Link href="/auth/login" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3.5 text-[15px] font-semibold text-white hover:bg-white/10 transition-all">
                  I already have an account
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-line/70 bg-paper">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12 sm:py-16">
          <div className="grid md:grid-cols-4 gap-10">
            <div className="md:col-span-2">
              <Logo />
              <p className="mt-5 text-[15px] text-ink/65 leading-relaxed max-w-sm">
                A ride-sharing platform for on-demand rides and scheduled carpools. Share the ride, split the cost, move together.
              </p>
              <p className="mt-6 text-sm text-ink/45">
                A final year project &middot; Design and Implementation of a Ride Sharing Service
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink mb-4">Product</p>
              <ul className="space-y-3 text-[15px] text-ink/65">
                <li><a href="#how-it-works" className="hover:text-forest transition-colors">How it works</a></li>
                <li><a href="#modes" className="hover:text-forest transition-colors">Ride options</a></li>
                <li><a href="#features" className="hover:text-forest transition-colors">Features</a></li>
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink mb-4">Get started</p>
              <ul className="space-y-3 text-[15px] text-ink/65">
                <li><Link href="/auth/signup" className="hover:text-forest transition-colors">Create account</Link></li>
                <li><Link href="/auth/login" className="hover:text-forest transition-colors">Log in</Link></li>
                <li><Link href="/auth/signup?role=driver" className="hover:text-forest transition-colors">Become a driver</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-line/70 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-ink/45">
            <p>&copy; {new Date().getFullYear()} Waka. All rights reserved.</p>
            <p className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              Built with Next.js &amp; Supabase
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
