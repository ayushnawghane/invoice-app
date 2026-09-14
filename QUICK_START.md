# Quick Start

Get InvoiceGuru running locally in a few minutes.

## 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com) (free tier is enough).
2. Open **SQL Editor** → paste the entire contents of [`supabase-schema.sql`](supabase-schema.sql) → Run.
3. Go to **Settings → API** and copy:
   - **Project URL**
   - **anon / publishable key**
   - **service_role key** (needed only for the teammate-invite feature)

## 2. Environment

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NODE_ENV=development
```

## 3. Install and run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## 4. First run

1. **Register** an account — this makes you the company's `admin`.
2. **Onboarding** immediately asks for your business details (name, address, GSTIN, bank info) — this becomes your first Company Master.
3. **New invoice** — pick/enter a buyer, add line items, choose a GST slab or custom %, save.
4. Open the invoice and **Download PDF**.
5. As admin, visit **/users** to invite a teammate (sent via Supabase's built-in email — no extra service needed, just the service role key above).

## Deploying

See [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md) for pushing this to Vercel.

## How it's built

See [SUPABASE_MIGRATION.md](SUPABASE_MIGRATION.md) for the schema/permissions/RPC design, or the top-level [README.md](README.md) for a fuller feature/architecture overview.
