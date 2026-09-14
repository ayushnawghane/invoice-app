# Deploying to Vercel

## Prerequisites

- A GitHub account, a Vercel account, and a Supabase project already set up (see [QUICK_START.md](QUICK_START.md) if you haven't created one yet).
- The schema from [`supabase-schema.sql`](supabase-schema.sql) already run in your Supabase project's SQL Editor.

## 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

## 2. Import into Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New… → Project** → import your repository.
2. Framework preset: Next.js (auto-detected).

## 3. Environment variables

Add these in Vercel's project settings (**Settings → Environment Variables**):

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Settings → API → anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role key (needed for the "Invite teammate" feature) |
| `NODE_ENV` | `production` |

`SUPABASE_SERVICE_ROLE_KEY` is server-only — Vercel keeps it out of the client bundle, and the app only reads it inside route handlers (`lib/supabase/admin.ts`, guarded by the `server-only` package).

## 4. Deploy

Click **Deploy**. Vercel runs `next build`.

Note on the PWA build: `next-pwa` (configured in `next.config.js`) generates the service worker during production builds only — it's disabled in `next dev`, so you won't see `public/sw.js` locally, but it's produced on every Vercel build.

## 5. Point Supabase invites at your production URL

The teammate-invite email (`app/api/invites/route.ts`) sets `redirectTo` to the request's own origin, so once deployed it automatically points at your Vercel URL — no extra config needed. If you use a custom domain, just make sure it's set as your Vercel project's primary domain so `request.nextUrl.origin` resolves to it.

If Supabase's email templates need the redirect URL allow-listed: Supabase → **Authentication → URL Configuration → Redirect URLs**, add `https://your-domain.com/auth/callback`.

## Troubleshooting

- **"Invalid API key"** — double-check `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` match your Supabase project exactly (no trailing slash on the URL).
- **Invite emails don't send** — `SUPABASE_SERVICE_ROLE_KEY` missing or wrong; check the Vercel function logs for `app/api/invites`.
- **New user has no company after confirming their email** — make sure `supabase-schema.sql` was run in full, including the `handle_new_user` trigger on `auth.users`.
- **PDF download does nothing** — check the browser console; `html2canvas`/`jsPDF` run client-side and need the invoice's HTML (`#invoice-paper`) to have finished rendering first.
