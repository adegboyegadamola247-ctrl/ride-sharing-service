export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(' ')
}

export function formatNaira(amount: number | null | undefined) {
  if (amount === null || amount === undefined) return '₦0'
  return '₦' + Number(amount).toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

export function formatDateTime(value: string) {
  const d = new Date(value)
  return d.toLocaleString('en-NG', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function formatDate(value: string) {
  const d = new Date(value)
  return d.toLocaleDateString('en-NG', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function initials(name: string | null | undefined) {
  if (!name) return 'U'
  return name.split(' ').filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join('')
}

export function estimateFare(distanceKm: number) {
  // Simple fare model for demo: base + per-km
  const base = 800
  const perKm = 250
  return Math.round(base + distanceKm * perKm)
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
}

export function rideStatusLabel(status: string) {
  const map: Record<string, string> = {
    requested: 'Requested',
    accepted: 'Driver accepted',
    driver_arrived: 'Driver arrived',
    in_progress: 'In progress',
    completed: 'Completed',
    cancelled: 'Cancelled',
    scheduled: 'Scheduled',
    ongoing: 'Ongoing',
    confirmed: 'Confirmed',
    pending: 'Pending',
  }
  return map[status] || status
}

export function rideStatusColor(status: string) {
  const map: Record<string, string> = {
    requested: 'bg-amber/20 text-amber-800 border-amber/40',
    accepted: 'bg-blue-100 text-blue-800 border-blue-200',
    driver_arrived: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    in_progress: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    completed: 'bg-forest/10 text-forest border-forest/20',
    cancelled: 'bg-red-100 text-red-700 border-red-200',
    scheduled: 'bg-amber/20 text-amber-800 border-amber/40',
    ongoing: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    pending: 'bg-amber/20 text-amber-800 border-amber/40',
  }
  return map[status] || 'bg-gray-100 text-gray-700 border-gray-200'
}
