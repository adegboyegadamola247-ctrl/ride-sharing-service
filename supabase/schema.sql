-- Ride Sharing Service (Ride-hailing + Carpooling) - Supabase schema
-- Run in Supabase SQL editor or via management API

create extension if not exists "pgcrypto";

-- PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  bio text,
  is_driver boolean default false,
  is_rider boolean default true,
  rating numeric(3,2) default 5.0,
  rating_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- DRIVER PROFILES
create table if not exists public.driver_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade unique,
  vehicle_make text,
  vehicle_model text,
  vehicle_color text,
  plate_number text,
  vehicle_year integer,
  seats_available integer default 4,
  license_number text,
  is_online boolean default false,
  is_available boolean default true,
  current_lat double precision,
  current_lng double precision,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RIDE-HAILING REQUESTS
create table if not exists public.rides (
  id uuid primary key default gen_random_uuid(),
  rider_id uuid not null references public.profiles(id) on delete cascade,
  driver_id uuid references public.profiles(id) on delete set null,
  pickup_address text not null,
  pickup_lat double precision,
  pickup_lng double precision,
  dropoff_address text not null,
  dropoff_lat double precision,
  dropoff_lng double precision,
  status text not null default 'requested' check (status in ('requested','accepted','driver_arrived','in_progress','completed','cancelled')),
  fare_estimate numeric(10,2),
  fare_final numeric(10,2),
  distance_km numeric(10,2),
  payment_method text default 'cash' check (payment_method in ('cash','card','wallet')),
  notes text,
  requested_at timestamptz default now(),
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  cancel_reason text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- CARPOOL TRIPS (scheduled)
create table if not exists public.carpools (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references public.profiles(id) on delete cascade,
  origin_address text not null,
  origin_lat double precision,
  origin_lng double precision,
  destination_address text not null,
  destination_lat double precision,
  destination_lng double precision,
  departure_time timestamptz not null,
  available_seats integer not null default 3,
  total_seats integer not null default 3,
  price_per_seat numeric(10,2) not null default 0,
  status text not null default 'scheduled' check (status in ('scheduled','ongoing','completed','cancelled')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- CARPOOL BOOKINGS
create table if not exists public.carpool_bookings (
  id uuid primary key default gen_random_uuid(),
  carpool_id uuid not null references public.carpools(id) on delete cascade,
  passenger_id uuid not null references public.profiles(id) on delete cascade,
  seats_booked integer not null default 1,
  status text not null default 'confirmed' check (status in ('pending','confirmed','cancelled','completed')),
  total_price numeric(10,2) default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (carpool_id, passenger_id)
);

-- REVIEWS
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  ride_id uuid references public.rides(id) on delete cascade,
  carpool_id uuid references public.carpools(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  reviewee_id uuid not null references public.profiles(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamptz default now()
);

-- NOTIFICATIONS
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text default 'info',
  is_read boolean default false,
  data jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- updated_at trigger function
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at before update on public.profiles for each row execute procedure public.handle_updated_at();
create trigger driver_profiles_updated_at before update on public.driver_profiles for each row execute procedure public.handle_updated_at();
create trigger rides_updated_at before update on public.rides for each row execute procedure public.handle_updated_at();
create trigger carpools_updated_at before update on public.carpools for each row execute procedure public.handle_updated_at();
create trigger carpool_bookings_updated_at before update on public.carpool_bookings for each row execute procedure public.handle_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, phone, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'avatar_url', '')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- When a carpool booking is confirmed, decrement available seats
create or replace function public.handle_carpool_booking()
returns trigger as $$
begin
  if (TG_OP = 'INSERT' and new.status = 'confirmed') then
    update public.carpools
      set available_seats = available_seats - new.seats_booked
      where id = new.carpool_id and available_seats >= new.seats_booked;
  elsif (TG_OP = 'UPDATE' and old.status = 'confirmed' and new.status = 'cancelled') then
    update public.carpools
      set available_seats = available_seats + old.seats_booked
      where id = old.carpool_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_carpool_booking_change on public.carpool_bookings;
create trigger on_carpool_booking_change
  after insert or update on public.carpool_bookings
  for each row execute procedure public.handle_carpool_booking();

-- RLS
alter table public.profiles enable row level security;
alter table public.driver_profiles enable row level security;
alter table public.rides enable row level security;
alter table public.carpools enable row level security;
alter table public.carpool_bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Profiles policies
create policy "Public profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);

-- Driver profiles policies
create policy "Driver profiles viewable by everyone" on public.driver_profiles for select using (true);
create policy "Users can insert own driver profile" on public.driver_profiles for insert with check (auth.uid() = user_id);
create policy "Users can update own driver profile" on public.driver_profiles for update using (auth.uid() = user_id);

-- Rides policies
create policy "Riders can view own rides" on public.rides for select using (auth.uid() = rider_id or auth.uid() = driver_id or (status = 'requested' and driver_id is null));
create policy "Riders can create rides" on public.rides for insert with check (auth.uid() = rider_id);
create policy "Participants can update rides" on public.rides for update using (auth.uid() = rider_id or auth.uid() = driver_id or (driver_id is null and status = 'requested'));

-- Carpools policies
create policy "Carpools are viewable by everyone" on public.carpools for select using (true);
create policy "Drivers can create carpools" on public.carpools for insert with check (auth.uid() = driver_id);
create policy "Drivers can update own carpools" on public.carpools for update using (auth.uid() = driver_id);

-- Carpool bookings policies
create policy "Users can view related bookings" on public.carpool_bookings for select using (
  auth.uid() = passenger_id or auth.uid() in (select driver_id from public.carpools where id = carpool_id)
);
create policy "Passengers can create bookings" on public.carpool_bookings for insert with check (auth.uid() = passenger_id);
create policy "Participants can update bookings" on public.carpool_bookings for update using (
  auth.uid() = passenger_id or auth.uid() in (select driver_id from public.carpools where id = carpool_id)
);

-- Reviews policies
create policy "Reviews are viewable by everyone" on public.reviews for select using (true);
create policy "Users can create reviews" on public.reviews for insert with check (auth.uid() = reviewer_id);

-- Notifications policies
create policy "Users can view own notifications" on public.notifications for select using (auth.uid() = user_id);
create policy "Users can update own notifications" on public.notifications for update using (auth.uid() = user_id);
create policy "System can insert notifications" on public.notifications for insert with check (auth.uid() = user_id);

-- Enable realtime for key tables
alter publication supabase_realtime add table public.rides;
alter publication supabase_realtime add table public.carpools;
alter publication supabase_realtime add table public.carpool_bookings;
alter publication supabase_realtime add table public.notifications;

-- Indexes
create index if not exists idx_rides_rider on public.rides(rider_id);
create index if not exists idx_rides_driver on public.rides(driver_id);
create index if not exists idx_rides_status on public.rides(status);
create index if not exists idx_carpools_driver on public.carpools(driver_id);
create index if not exists idx_carpools_departure on public.carpools(departure_time);
create index if not exists idx_carpool_bookings_carpool on public.carpool_bookings(carpool_id);
create index if not exists idx_carpool_bookings_passenger on public.carpool_bookings(passenger_id);
create index if not exists idx_notifications_user on public.notifications(user_id);
