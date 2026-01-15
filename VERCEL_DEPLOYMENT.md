# Vercel Deployment Guide - Invoice App with Supabase

This guide will help you deploy the Next.js Invoice App with **Supabase** on Vercel for free.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Supabase Setup (FREE)](#supabase-setup-free)
3. [Local Setup](#local-setup)
4. [Deploying to Vercel](#deploying-to-vercel)
5. [Environment Variables](#environment-variables)
6. [Testing the Deployment](#testing-the-deployment)
7. [Troubleshooting](#troubleshooting)

---

## Prerequisites

Before you start, make sure you have:

- A GitHub account
- A Vercel account (sign up at [vercel.com](https://vercel.com))
- A Supabase account (sign up at [supabase.com](https://supabase.com) - completely free)
- Node.js 18+ installed locally
- Git installed locally

---

## Supabase Setup (FREE)

Supabase provides a **completely free** PostgreSQL database with authentication.

### 1. Create a Supabase Account

1. Go to [supabase.com](https://supabase.com)
2. Click **"Start your project"**
3. Sign up for a free account (GitHub, Google, or email)
4. **No credit card required!**

### 2. Create a New Project

1. After logging in, click **"New Project"**
2. **Project name**: `invoice-app`
3. **Database password**: Generate a secure password (save this somewhere safe) dasdadasdsads
4. **Region**: Choose a region closest to your users
5. Click **"Create new project"**

This takes about 1-2 minutes to provision.

### 3. Run Database Schema

Once your project is ready:

1. Click on **"SQL Editor"** in the left sidebar
2. Click **"New Query"**
3. Copy the entire content of `supabase-schema.sql` from this project
4. Paste it into the SQL Editor
5. Click **"Run"** to create all tables

### 4. Get Supabase Credentials

1. Go to your project dashboard
2. Click on **Settings** (gear icon) → **API**
3. Copy these values:
   - **Project URL**: `https://xxxxxxxxxxxxx.supabase.co`
   - **anon public** key: Starts with `eyJhbGc...`

**Important**: Use the **anon** key (not service_role key) for client-side access.

### 5. Optional: Configure Row Level Security (RLS)

The schema includes RLS policies for security. If you want to use Supabase Auth instead of JWT, you can enable it. For now, we're using JWT auth with Supabase as the database.

---

## Local Setup

### 1. Install Dependencies

```bash
cd nextjs-app
npm install
```

### 2. Configure Local Environment

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
JWT_SECRET=your-jwt-secret-for-development
NODE_ENV=development
```

### 3. Run Locally

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

---

## Deploying to Vercel

### Step 1: Push Code to GitHub

1. Initialize git (if not already done):
```bash
cd nextjs-app
git init
git add .
git commit -m "Initial commit: Next.js Invoice App with Supabase"
```

2. Create a new repository on GitHub and push:
```bash
git remote add origin https://github.com/YOUR_USERNAME/invoice-app.git
git branch -M main
git push -u origin main
```

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and log in
2. Click **"Add New..."** → **"Project"**
3. Import your GitHub repository
4. Vercel will automatically detect it as a Next.js project

### Step 3: Configure Environment Variables

During deployment setup, add these environment variables:

| Variable Name | Value | Description |
|--------------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | e.g., `https://xxxxxxxxxxxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key | From Supabase Settings → API |
| `JWT_SECRET` | Generate a secure random string | Use a long random string |
| `NODE_ENV` | `production` | Set to production |

**Important**: `NEXT_PUBLIC_SUPABASE_` prefix makes these variables available on both client and server.

### Step 4: Deploy

Click **"Deploy"** and wait for the deployment to complete.

### Step 5: Add Custom Domain (Optional)

1. Go to your project **Settings** → **Domains**
2. Add your custom domain (e.g., `invoice.yourdomain.com`)
3. Follow the DNS instructions provided by Vercel

---

## Environment Variables

### For Local Development (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
JWT_SECRET=dev-secret-change-me
NODE_ENV=development
```

### For Production (Vercel)

Use your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
JWT_SECRET=generate-secure-random-string-here
NODE_ENV=production
```

### Generating a Secure JWT Secret

You can generate a secure JWT secret using:

```bash
# Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Or use an online generator
# https://www.grc.com/passwords.htm
```

---

## Testing the Deployment

### 1. Create Your First User

1. Visit your deployed site (e.g., `https://invoice-app.vercel.app`)
2. Click **"Register"**
3. Fill in your details
4. Select **"Admin"** role to get full access
5. Click **"Create account"**

The user will be created in your Supabase database.

### 2. Login and Create an Invoice

1. Login with your credentials
2. Click **"New Invoice"**
3. Fill in invoice details:
   - Client name
   - Invoice date
   - Seller and buyer information
   - Add line items
4. Click **"Create Invoice"**

### 3. Download PDF

1. Click on the invoice from the list
2. Click **"Download PDF"** to generate and download the PDF

### 4. Check Supabase Dashboard

1. Go to your Supabase project
2. Click on **Table Editor** in the left sidebar
3. You should see your invoices in the `invoices` table
4. Users are in the `users` table
5. Audit logs are in the `audit_logs` table

---

## Troubleshooting

### Issue: Database Connection Failed

**Error**: `SupabaseClientError` or connection refused

**Solution**:
- Verify Supabase URL and anon key in Vercel environment variables
- Make sure the Supabase project is active (check dashboard)
- Ensure the database schema was run in Supabase SQL Editor

### Issue: "Invalid token" error

**Solution**:
- Clear your browser localStorage
- Log out and log in again
- Make sure `JWT_SECRET` is consistent across all deployments

### Issue: PDF generation fails

**Solution**:
- PDF generation uses `@react-pdf/renderer` which works on Vercel
- Check server logs in Vercel dashboard
- Ensure all dependencies are installed correctly

### Issue: Deployment fails

**Solution**:
- Check build logs in Vercel dashboard
- Ensure all dependencies are in `package.json`
- Make sure `tsconfig.json` is correct
- Verify no TypeScript errors in your code

### Issue: Row Level Security (RLS) blocking queries

**Solution**:
- The schema includes RLS policies for security
- Check Supabase logs for RLS violations
- For development, you can temporarily disable RLS:
  ```sql
  ALTER TABLE invoices DISABLE ROW LEVEL SECURITY;
  ```

### Issue: "Schema not found" error

**Solution**:
- Run the SQL schema in Supabase SQL Editor
- Verify all tables exist:
  ```sql
  SELECT table_name FROM information_schema.tables
  WHERE table_schema = 'public';
  ```

---

## Free Tier Limitations

### Vercel Free Tier

- ✅ Unlimited projects
- ✅ 100GB bandwidth per month
- ✅ 6,000 minutes of execution time per month
- ⚠️ Serverless functions have 10-second timeout (free tier)
- ⚠️ No custom SSL (but HTTPS is included)

### Supabase Free Tier

- ✅ **500MB database storage**
- ✅ **50MB file storage**
- ✅ **1GB bandwidth per month**
- ✅ **2 API keys** (anon + service_role)
- ✅ **Realtime subscriptions**
- ✅ **Row Level Security**
- ✅ **Automatic backups** (7 days retention)
- ✅ **Point-in-time recovery** (7 days)

**These limits are perfect for personal use and small applications!**

---

## Performance Optimization

### 1. Enable Caching

Add caching headers in `next.config.js`:

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 's-maxage=60, stale-while-revalidate',
          },
        ],
      },
    ];
  },
};

module.exports = nextConfig;
```

### 2. Use Vercel Edge Functions

For frequently accessed API endpoints, convert them to Edge Functions:

```js
export const runtime = 'edge';
```

### 3. Optimize Database Queries

Supabase automatically adds indexes. The schema includes indexes on:
- `users.email`
- `invoices.status`, `invoices.client_name`, `invoices.deleted_at`
- `audit_logs.user_id`, `audit_logs.invoice_id`

### 4. Use Database Functions

Create complex queries as PostgreSQL functions in Supabase:

```sql
CREATE OR REPLACE FUNCTION get_invoice_stats(user_id UUID)
RETURNS TABLE (
  total_invoices BIGINT,
  total_revenue NUMERIC,
  paid_invoices BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*) as total_invoices,
    COALESCE(SUM(total), 0) as total_revenue,
    COUNT(*) FILTER (WHERE status = 'paid') as paid_invoices
  FROM invoices
  WHERE created_by = user_id AND deleted_at IS NULL;
END;
$$ LANGUAGE plpgsql;
```

---

## Security Best Practices

1. **Always use HTTPS** (Vercel provides this automatically)
2. **Never commit `.env.local`** to git
3. **Use strong JWT secrets** for production
4. **Keep anon key secure** (it's okay to expose, but don't share service_role key)
5. **Enable Row Level Security** (already in schema)
6. **Regularly update dependencies**
7. **Use Vercel's security headers** (enabled by default)

### Supabase Security

The schema includes:
- ✅ Row Level Security (RLS) policies
- ✅ Foreign key constraints
- ✅ Check constraints for enums
- ✅ Auto-updating timestamps
- ✅ Cascade deletes for related records

---

## Monitoring

### Vercel Dashboard

Monitor your app at:
- **Deployments**: See build history and logs
- **Functions**: View serverless function execution
- **Analytics**: Track visitors and performance

### Supabase Dashboard

Monitor your database at:
- **Database**: View tables, indexes, and stats
- **SQL Editor**: Run queries and analyze performance
- **Logs**: View database queries and errors
- **Reports**: Monitor storage usage and API calls

---

## Backup & Recovery

### Automatic Backups

Supabase automatically backs up your database:
- Backups are retained for **7 days** on free tier
- Point-in-time recovery available within 7 days
- No manual backup needed!

### Manual Backup

```bash
# Using pg_dump
pg_dump -h db.xxx.supabase.co -U postgres -d postgres > backup.sql

# Restore backup
psql -h db.xxx.supabase.co -U postgres -d postgres < backup.sql
```

### Supabase CLI

Install Supabase CLI for local development:

```bash
# Install CLI
npm install -g supabase

# Start local Supabase
supabase start

# Seed data
supabase db seed supabase-schema.sql
```

---

## Migration from MySQL to Supabase

If you're migrating from the MySQL version:

### Schema Changes

| MySQL | PostgreSQL (Supabase) |
|--------|---------------------|
| `DECIMAL(12,2)` | `NUMERIC(12,2)` |
| `TEXT` | `TEXT` (same) |
| `LONGTEXT` | `TEXT` (same) |
| `VARCHAR(255)` | `VARCHAR(255)` (same) |
| `CHAR(36)` | `UUID` (better!) |
| `TIMESTAMP` | `TIMESTAMP WITH TIME ZONE` (better!) |
| `ENUM('a','b')` | `TEXT CHECK (IN ('a','b'))` (more flexible) |

### Data Migration

1. Export MySQL data:
```bash
mysqldump -u root -p invoice_app > mysql_backup.sql
```

2. Convert to PostgreSQL format (use pgloader or manual script)
3. Import to Supabase:
```bash
psql -h db.xxx.supabase.co -U postgres -d postgres < converted_data.sql
```

---

## Support

### Vercel Documentation
- [Vercel Docs](https://vercel.com/docs)

### Supabase Documentation
- [Supabase Docs](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)

### Next.js Documentation
- [Next.js Docs](https://nextjs.org/docs)

---

## Next Steps

1. **Add Email Notifications**: Use Supabase Email Auth or integrate with Resend
2. **Add Webhooks**: Create webhook integrations with other services
3. **Add Analytics**: Use Vercel Analytics or Google Analytics
4. **Add CI/CD**: Set up GitHub Actions for testing
5. **Custom Branding**: Add your company logo and colors
6. **Enable Realtime**: Use Supabase Realtime for live invoice updates

---

## Summary

You now have a fully functional Invoice App deployed on Vercel with a **completely free** Supabase database. The app includes:

- ✅ User authentication with JWT
- ✅ Role-based access control (admin, accountant, viewer)
- ✅ Invoice CRUD operations
- ✅ PDF generation
- ✅ Invoice versioning
- ✅ Audit logging
- ✅ Search and filter functionality
- ✅ Responsive design with Tailwind CSS
- ✅ Row Level Security for data protection
- ✅ Automatic backups (7 days)

**Best of all:**
- 💰 **100% FREE** on both Vercel and Supabase
- 🚀 **Easy deployment** in minutes
- 🔒 **Secure** with RLS and HTTPS
- 📈 **Scalable** when you need it

---

## Why Supabase + Vercel?

### ✅ Perfect Together

| Feature | Vercel | Supabase | Combined |
|---------|---------|-----------|----------|
| Hosting | Frontend + API | Database | Full-stack |
| Free Tier | Yes | Yes | **100% Free** |
| SSL | Auto | Auto | Auto |
| Backups | N/A | 7 days | Covered |
| Security | Headers | RLS | Multi-layer |
| Monitoring | Built-in | Built-in | Complete |
| Latency | Global | Regions | Optimized |

### ✅ Better Than PlanetScale

| Feature | PlanetScale | Supabase |
|---------|-------------|-----------|
| Free Tier | ❌ No | ✅ Yes (500MB) |
| Auth | ❌ No | ✅ Built-in |
| Storage | ❌ No | ✅ 50MB |
| Realtime | ❌ No | ✅ Yes |
| Database | MySQL | PostgreSQL |
| Type | Forked MySQL | Native Postgres |

---

## Quick Commands Reference

```bash
# Local development
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Push to GitHub
git add .
git commit -m "Update"
git push

# Vercel deployment (automatic on push to main)
# Or deploy manually
vercel --prod
```

---

Your Invoice App is now ready for deployment! 🎉
