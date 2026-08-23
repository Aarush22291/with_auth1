# Yuvkriti Website (with admin auth)

This repository contains the Yuvkriti website: a public NGO site plus an authenticated admin panel for managing field drives.

## What this project includes

- Public pages for home, drives, drive details, contact, and donate
- Supabase-backed drives content (read from `public.drives`)
- Admin login and dashboard at `/admin/login` and `/admin`
- Role-based admin access using Supabase auth + database policies

## Tech stack

- React 19
- TanStack Start + TanStack Router
- TanStack Query
- Supabase
- Vite

## Local development

1. Install dependencies:

```bash
npm install
```

2. Set environment variables:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

3. Start dev server:

```bash
npm run dev
```

## Scripts

- `npm run dev` – start development server
- `npm run build` – production build
- `npm run build:dev` – development-mode build
- `npm run preview` – preview built app
- `npm run lint` – run ESLint
- `npm run format` – run Prettier

## Project structure

- `/src/routes` – file-based routes
- `/src/lib/drives.functions.ts` – public server functions for drives
- `/src/lib/admin-drives.functions.ts` – authenticated admin server functions
- `/src/integrations/supabase` – Supabase clients and auth middleware
- `/supabase/migrations` – database schema and policy migrations

## Deployment

See `/home/runner/work/with_auth1/with_auth1/DEPLOY.md` for Vercel deployment and admin setup instructions.
