# Waka — Ride Sharing Service

**Project title:** Design and Implementation of a Ride Sharing Service  
**Brand name:** Waka

Waka is a web-based ride sharing platform that supports both **on-demand ride-hailing** and **scheduled carpooling** in one application. Riders can request a ride instantly or book a seat on a shared trip, while drivers can accept ride requests and publish upcoming carpools.

## Features

- **Authentication & profiles** — email/password sign up and login, editable user profile, driver/rider roles.
- **Ride-hailing (on-demand)** — request a ride, estimate fare, track trip status (`requested → accepted → driver arrived → in progress → completed`), cancel rides.
- **Carpooling (scheduled)** — drivers post trips with origin/destination, departure time, seat count and price per seat; passengers browse and book seats.
- **Driver mode** — go online, view open ride requests, accept and manage trips, manage vehicle details.
- **Real-time updates** — Supabase Realtime subscriptions for ride and carpool changes.
- **Trip history** — combined view of ride-hailing and carpool activity.
- **Admin panel (`/admin`)** — admin-only dashboard to view platform stats and manage users, rides, carpools, and bookings.
- **Map-ready location input** — Nominatim/OpenStreetMap place search for pickup/destination and fare estimation.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend / Database / Auth / Realtime:** Supabase (Postgres, Auth, Realtime, Row Level Security)
- **Maps/Geocoding:** OpenStreetMap Nominatim (no paid API key required)
- **Deployment:** Vercel

## Project Structure

```text
src/
  app/
    page.tsx                      # Landing page
    auth/                         # Login, signup, callback
    dashboard/                    # Authenticated app
      page.tsx                    # Overview
      rides/                      # Ride-hailing (request & track)
      drive/                      # Driver mode (accept/manage rides)
      carpools/                   # Browse/book carpools
      carpools/create/            # Post a carpool trip
      history/                    # Combined history
      profile/                    # User & vehicle profile
    admin/                        # Admin panel (admin-only)
    api/admin/                    # Admin API routes (service role)
  components/                     # Shared UI components
  lib/supabase/                   # Supabase client (browser/server/middleware)
  lib/utils.ts                    # Helpers (fare estimate, formatting)
  types/                          # TypeScript types
supabase/
  schema.sql                      # Database schema, triggers, RLS policies
```

## Database Setup (Supabase)

1. Create a Supabase project.
2. Open the SQL Editor in Supabase.
3. Run the contents of [`supabase/schema.sql`](./supabase/schema.sql).
4. In Authentication settings, configure your Site URL and Redirect URLs for your deployed domain.

The schema creates these main tables:
- `profiles`
- `driver_profiles`
- `rides`
- `carpools`
- `carpool_bookings`
- `reviews`
- `notifications`

It also includes triggers (auto profile creation, carpool seat management) and Row Level Security policies.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repo in Vercel.
3. Add the environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` (your Vercel URL)
4. Deploy.
5. Add your Vercel URL to Supabase Auth redirect URLs (`https://your-app.vercel.app/**`).

## Academic Context

This project was developed as a final year project titled **"Design and Implementation of a Ride Sharing Service"**. It demonstrates the design and implementation of a dual-mode ride sharing platform combining real-time ride-hailing and scheduled carpooling.
