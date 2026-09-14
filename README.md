# InvoiceGuru

A multi-company GST invoicing app: every company keeps its own reusable business profile ("Master") — name, address, GSTIN, bank details — and issues, tracks, and audits invoices against it. Built with Next.js (App Router), Supabase (Postgres + Auth), and installable as a PWA for mobile use.

## Features

- **Supabase Auth** — email/password today; a Google sign-in button is wired up and ready to enable once OAuth credentials are configured.
- **Company-centric multi-tenancy** — one company per account, with two roles: `admin` (manages teammates via email invite, sees the audit log) and everyone else, who has full day-to-day access (masters, clients, invoices — no per-action role gating).
- **Company Masters** — one or more issuer profiles (business name, address, GSTIN, PAN, bank details, signatory) used as the "seller" on every invoice.
- **Clients** — reusable buyer profiles, or type a one-off buyer per invoice.
- **Invoices** — dynamic line items, a live preview while editing, GST as either a standard slab (0/5/12/18/28%, auto-split into CGST+SGST for same-state or IGST for inter-state) or a custom percentage, full edit history (`invoice_versions`), status tracking (draft → finalized → paid/cancelled), soft-delete with a Trash/Restore view.
- **PDF export** — the invoice is rendered to a self-contained HTML document server-side and stored (`invoices.html_content`); "Download PDF" rasterizes that stored HTML client-side (html2canvas + jsPDF), so it works offline once the page has loaded.
- **Audit log** — every create/update/status-change/PDF-download/restore is recorded, viewable by admins.
- **PWA** — installable on mobile via `next-pwa` + `public/manifest.json`.

## Tech stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Supabase: Postgres, Auth (`@supabase/ssr`), Row Level Security, Postgres functions (RPCs) for atomic invoice writes
- Framer Motion for UI motion
- html2canvas + jsPDF for client-side PDF export
- next-pwa for the installable app shell

## Setup

### 1. Create a Supabase project

Create a project at [supabase.com](https://supabase.com), then open the SQL Editor and run everything in [`supabase-schema.sql`](supabase-schema.sql). It creates the schema, Row Level Security policies, and two Postgres functions (`create_invoice`, `update_invoice`) that the app calls via `supabase.rpc(...)`.

### 2. Environment variables

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-or-publishable-key

# Server-only — required for the "Invite teammate" feature on /users.
# Settings -> API -> service_role key in your Supabase project.
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

NODE_ENV=development
```

`SUPABASE_SERVICE_ROLE_KEY` is never sent to the browser — it's only read in `lib/supabase/admin.ts`, which is imported exclusively by server-only route handlers (guarded with the `server-only` package so it can't accidentally end up in a client bundle).

### 3. Install and run

```bash
npm install
npm run dev
```

Visit `http://localhost:3000`. First visit → register → you're walked through onboarding, which creates your company and its first Master in one step.

## Project structure

```
app/
  login/ register/ onboarding/          — auth + first-run setup
  reset-password/ auth/callback/ auth/set-password/  — password reset & invite acceptance
  dashboard/                            — stats overview
  masters/  clients/                    — CRUD for issuer & buyer profiles
  invoices/                             — list (search/filter), new, [id] (view+PDF), [id]/edit, [id]/versions, trash
  users/                                — admin-only: invite/remove teammates, change roles
  audit-log/                            — admin-only: full activity log
  api/invites/                          — server-only: sends Supabase invite emails (needs service role key)
  api/render-invoice/                   — server-only: renders the invoice HTML (keeps react-dom/server out of the client bundle)
lib/
  supabase/{client,server,middleware,admin}.ts  — Supabase client variants for each context
  invoiceTemplate.tsx                   — the actual invoice layout (React component + HTML serializer)
  gst.ts                                — GST slab constants + CGST/SGST-vs-IGST calculation
  numberToWords.ts                      — "Amount in Words" for INR
  types.ts                              — shared TS types, incl. the Database generic for the Supabase client
components/
  InvoiceForm.tsx, MasterForm.tsx, ClientForm.tsx, ItemsEditor.tsx, UsersManager.tsx, ...
supabase-schema.sql                     — full schema, RLS policies, and RPCs (source of truth for the DB)
```

## Roles

- **admin** — everything a regular member can do, plus: invite/remove teammates and change roles (`/users`), view the audit log (`/audit-log`).
- **member** (everyone else) — full access to Masters, Clients, and Invoices (create/edit/delete/status-change). No read-only role exists by design — see the audit log if you need an activity trail.

## Deployment

See [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md).

## Architecture reference

See [SUPABASE_MIGRATION.md](SUPABASE_MIGRATION.md) for the schema/RLS/RPC design in detail.
