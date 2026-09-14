# Architecture & Schema Reference

This app has no MySQL/legacy backend left to migrate from — this document instead explains how the Supabase side is structured, since it's the source of truth for auth, tenancy, and permissions. The full DDL lives in [`supabase-schema.sql`](supabase-schema.sql); this is the "why", that file is the "what".

## Auth

Supabase Auth (`auth.users`) handles sign-in — email/password today, Google OAuth is wired into the login UI but disabled pending credentials. A Postgres trigger (`handle_new_user`, fires `after insert on auth.users`) auto-creates a matching row in `public.profiles` for every new auth user.

## Tenancy: companies → everything else

`companies` is the tenant. Every other business table (`company_masters`, `clients`, `invoices`, `invoice_items`, `invoice_versions`, `audit_logs`) carries a `company_id` foreign key, and `profiles.company_id` ties a user to exactly one company. Row Level Security enforces the boundary everywhere via a helper function:

```sql
create function get_my_company_id() returns uuid
  as $$ select company_id from profiles where id = auth.uid() $$;
```

Every RLS policy is, at minimum, `company_id = get_my_company_id()`.

## Roles

Two roles only, `profiles.role`: `'admin' | 'member'`.

- **admin** — the only role-gated things in the app: inviting/removing teammates and changing roles (`/users`), and reading the audit log (`/audit-log`). Also the only role that can update the `companies` row itself.
- **member** — everything else (masters, clients, invoices: full create/edit/delete/status-change) is open to any authenticated company member, no role check. This is intentional — there's no "read-only" role.

The signer-up who creates a company (via the onboarding RPC) always becomes `admin`. Invited users get whatever role the inviting admin picked, carried through `auth.users.raw_user_meta_data` (`invited_company_id`, `invited_role`) and read by `handle_new_user`.

## Inviting teammates

`admin.inviteUserByEmail` (Supabase Auth's built-in admin API) sends the invite email — no third-party email service needed, just the `SUPABASE_SERVICE_ROLE_KEY` server-side (see `app/api/invites/route.ts` and `lib/supabase/admin.ts`, which is guarded with the `server-only` package). The invited user's `company_id`/`role` are baked into their `auth.users` row at invite time via `raw_user_meta_data`, so by the time they click the email link and land on `/auth/set-password`, `handle_new_user` has already attached them to the right company.

## Masters, Clients, Invoices

- **`company_masters`** — the issuer/seller profile printed on invoices (business name, address, GSTIN, PAN, bank details, signatory). A company usually has one; the schema allows more (e.g. multiple GST registrations).
- **`clients`** — reusable buyer profiles. Optional — an invoice can carry a one-off buyer instead.
- **`invoices`** — header fields (number, dates, GST mode/rates, totals, status) plus two **frozen JSON snapshots**, `seller_snapshot` and `buyer_snapshot`, captured at save time. These exist so editing a Master or Client later never rewrites history on past invoices.
- **`invoice_items`** — normalized line items (not a JSON blob), so audits/reports can actually query them.
- **`invoice_versions`** — a full snapshot written on every create/edit, powering the version-history view.
- **`html_content`** — the invoice's canonical rendered HTML (see `lib/invoiceTemplate.tsx`), generated server-side via `app/api/render-invoice/route.ts` and stored on the invoice row. It's what "Download PDF" rasterizes client-side, and what future re-downloads use — no need to re-render from scratch.

## Why two RPCs instead of plain inserts

`create_invoice(p_invoice, p_items)` and `update_invoice(p_invoice_id, p_invoice, p_items, ...)` are `SECURITY DEFINER` Postgres functions that: atomically bump the company's invoice-number sequence, insert the invoice row, insert all line items, write an `invoice_versions` snapshot, and write an `audit_logs` row — all in one transaction. Doing this as separate client-side calls would risk partial writes (e.g. an invoice with no items) and a race condition on the invoice-number counter under concurrent creates.

## Invoice numbering

`companies.next_invoice_seq` is an integer counter, incremented atomically inside `create_invoice` (`UPDATE ... SET next_invoice_seq = next_invoice_seq + 1 RETURNING`), formatted as `INV-0001`, `INV-0002`, etc. This avoids both the race condition and the numeric-vs-text sorting bug that a naive "look up the last invoice number" approach has once you pass 4 digits.

## Audit log

`audit_logs` records: company/master/client creation & edits, invoice create/update/status-change/PDF-download/delete/restore, and teammate invites. Admin-only to view (`/audit-log`), matching the "admin manages the team, sees the trail" split described above.
