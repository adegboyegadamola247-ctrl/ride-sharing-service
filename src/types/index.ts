export type Profile = {
  id: string
  full_name: string | null
  phone: string | null
  avatar_url: string | null
  bio: string | null
  is_driver: boolean
  is_rider: boolean
  is_admin?: boolean
  rating: number
  rating_count: number
  created_at: string
}

export type DriverProfile = {
  id: string
  user_id: string
  vehicle_make: string | null
  vehicle_model: string | null
  vehicle_color: string | null
  plate_number: string | null
  vehicle_year: number | null
  seats_available: number
  license_number: string | null
  is_online: boolean
  is_available: boolean
  current_lat: number | null
  current_lng: number | null
}

export type RideStatus = 'requested' | 'accepted' | 'driver_arrived' | 'in_progress' | 'completed' | 'cancelled'

export type Ride = {
  id: string
  rider_id: string
  driver_id: string | null
  pickup_address: string
  pickup_lat: number | null
  pickup_lng: number | null
  dropoff_address: string
  dropoff_lat: number | null
  dropoff_lng: number | null
  status: RideStatus
  fare_estimate: number | null
  fare_final: number | null
  distance_km: number | null
  payment_method: string
  notes: string | null
  requested_at: string
  accepted_at: string | null
  started_at: string | null
  completed_at: string | null
  cancelled_at: string | null
  cancel_reason: string | null
  created_at: string
  rider?: Profile
  driver?: Profile
}

export type CarpoolStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled'

export type Carpool = {
  id: string
  driver_id: string
  origin_address: string
  origin_lat: number | null
  origin_lng: number | null
  destination_address: string
  destination_lat: number | null
  destination_lng: number | null
  departure_time: string
  available_seats: number
  total_seats: number
  price_per_seat: number
  status: CarpoolStatus
  notes: string | null
  created_at: string
  driver?: Profile
}

export type CarpoolBooking = {
  id: string
  carpool_id: string
  passenger_id: string
  seats_booked: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  total_price: number
  created_at: string
  carpool?: Carpool
  passenger?: Profile
}
