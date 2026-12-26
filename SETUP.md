# Proofly — Setup & Deployment Guide

Proofly uses **Next.js (App Router)**, **Supabase** (Auth, PostgreSQL, Storage), and is ready to deploy on **Vercel**.

## 1. Local Installation

```bash
npm install
cp .env.example .env.local
```

## 2. Create a Supabase Project

1. Sign in to [Supabase](https://supabase.com/dashboard) and create a new project.
2. Navigate to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY` *(server-only; never expose in client code)*
3. Paste them into `.env.local`.

## 3. Run the Database Migration

Open **SQL Editor** in your Supabase dashboard, paste the contents of:
`supabase/migrations/0001_initial_schema.sql`
and click **Run**.

This creates:
- Tables: `profiles`, `projects`, `testimonial_requests`, `testimonials`, `subscriptions`, `payment_events`, `profile_events`, `submission_rate_limits`
- Public-safe view: `public_testimonials` (never exposes `client_email` or `request_id`)
- Row Level Security (RLS) policies on all tables
- Billing-column protection trigger (`plan` and `hide_branding` cannot be self-escalated by clients)
- Auth signup trigger (`handle_new_user`)
- Storage buckets & owner-scoped policies: `avatars` and `project-media`

## 4. Configure Auth Redirect URLs

In Supabase **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (or your Vercel production URL)
- **Additional Redirect URLs**:
  - `http://localhost:3000/auth/callback`
  - `http://localhost:3000/reset-password`
  - `https://your-domain.vercel.app/auth/callback`
  - `https://your-domain.vercel.app/reset-password`

## 5. Run Locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

## 6. Deploy to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. Import into Vercel.
3. Add environment variables from `.env.example` (`NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`).
4. Deploy. Update `NEXT_PUBLIC_APP_URL` and Supabase Auth redirect URLs to match your live domain.

## 7. Profile Picture Uploads (Cloudinary)

Profile pictures upload securely through `/api/profile/avatar` to Cloudinary, store the returned `secure_url` (and optional `avatar_public_id`) directly in Supabase `profiles`, and delete both the Cloudinary asset and database link when removed.

1. Create a free account at [Cloudinary](https://cloudinary.com/).
2. From the Cloudinary Dashboard, copy **Cloud Name**, **API Key**, and **API Secret**.
3. Add them to `.env.local` (server-only, never `NEXT_PUBLIC_`):
   ```env
   CLOUDINARY_CLOUD_NAME=your-cloud-name
   CLOUDINARY_API_KEY=your-cloudinary-api-key
   CLOUDINARY_API_SECRET=your-cloudinary-api-secret
   ```
4. *(Recommended)* Run `supabase/migrations/0002_avatar_public_id.sql` in the Supabase SQL Editor so `avatar_public_id` is stored alongside `avatar_url`. (The route also supports URL-based deletion fallback if the column isn't added yet.)
5. Restart `npm run dev` (or redeploy on Vercel after adding the env vars).

## 8. Security Notes

- Testimonial request links use `crypto.randomBytes(32)` tokens. Only the SHA-256 hash (`token_hash`) is stored in PostgreSQL.
- Client submissions via `/request/[token]` are validated server-side with Zod, checked for expiration/revocation/one-time usage, and rate-limited via `submission_rate_limits`.
- Public queries read approved testimonials through the `public_testimonials` view so private client emails are never returned to anonymous users.
- Razorpay webhook handling (`/api/webhooks/razorpay`) verifies HMAC-SHA256 signatures and logs idempotent events into `payment_events`, returning `503` cleanly until billing keys are configured.
