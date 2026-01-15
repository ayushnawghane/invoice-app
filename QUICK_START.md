# Quick Start Guide - Next.js Invoice App with Supabase

Get your Invoice App running on Vercel in 5 minutes (completely FREE)! 🚀

---

## 📋 Prerequisites

- ✅ GitHub account
- ✅ Supabase account (free - [supabase.com](https://supabase.com))
- ✅ Vercel account (free - [vercel.com](https://vercel.com))
- ✅ Node.js 18+

---

## 🚀 5-Minute Deployment

### Step 1: Create Supabase Project (2 min)

1. Go to **[supabase.com](https://supabase.com)**
2. Click **"Start your project"**
3. Enter:
   - Project name: `invoice-app`
   - Database password: Generate a secure password (save it!)
4. Click **"Create new project"**
5. Wait ~2 minutes for provisioning

### Step 2: Setup Database (1 min)

1. In Supabase dashboard, click **"SQL Editor"** (left sidebar)
2. Click **"New Query"**
3. Open `supabase-schema.sql` from this project
4. Copy all SQL and paste into editor
5. Click **"Run"** ✓

### Step 3: Get Supabase Credentials (30 sec)

1. Click **Settings** (gear icon) → **API**
2. Copy these values:
   - **Project URL**: `https://xxxxxxxxx.supabase.co`
   - **anon public** key: `eyJhbGc...`

### Step 4: Deploy to Vercel (2 min)

1. **Push to GitHub**:
   ```bash
   cd nextjs-app
   git init
   git add .
   git commit -m "Invoice App with Supabase"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy**:
   - Go to **[vercel.com](https://vercel.com)**
   - Click **"Add New..."** → **"Project"**
   - Import your GitHub repository
   - Add environment variables:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     JWT_SECRET=generate-a-secure-random-string
     NODE_ENV=production
     ```
   - Click **"Deploy"** 🚀

### Step 5: Test! (1 min)

1. Visit your Vercel URL (e.g., `https://invoice-app.vercel.app`)
2. Click **"Register"**
3. Create an **Admin** account
4. Create your first invoice!
5. Download the PDF

---

## 🎉 Done!

You now have a **production-ready Invoice App** deployed:
- 🌐 On **Vercel** (free)
- 🗄️ With **Supabase** database (free)
- 💰 **$0/month** - completely free!
- 🔒 **Secure** with HTTPS and RLS
- 📈 **Scalable** - ready to grow

---

## 🆘 Need Help?

- **Full Guide**: [VERCEL_DEPLOYMENT.md](../VERCEL_DEPLOYMENT.md)
- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **Vercel Docs**: [vercel.com/docs](https://vercel.com/docs)

---

## 📌 What You Get

### Free Tier Limits (More Than Enough!)

**Vercel:**
- ✅ Unlimited projects
- ✅ 100GB bandwidth/month
- ✅ 6,000 execution minutes/month
- ✅ Global CDN

**Supabase:**
- ✅ 500MB database
- ✅ 50MB file storage
- ✅ 7-day backups
- ✅ Real-time subscriptions
- ✅ Row Level Security

### App Features

- ✅ User authentication
- ✅ Role-based access (Admin, Accountant, Viewer)
- ✅ Create/edit/delete invoices
- ✅ PDF generation
- ✅ Invoice versioning
- ✅ Audit logging
- ✅ Search & filter
- ✅ Responsive design

---

## 🔐 Environment Variables Quick Reference

### Local Development (`.env.local`)

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
JWT_SECRET=dev-secret-change-me
NODE_ENV=development
```

### Production (Vercel)

Same values, but:
- `JWT_SECRET` should be **secure and unique**
- `NODE_ENV=production`

---

## 📁 Files You Need

- `nextjs-app/` - The entire app
- `supabase-schema.sql` - Database setup
- `VERCEL_DEPLOYMENT.md` - Complete guide (if you get stuck)

---

## 💡 Pro Tips

1. **Generate secure JWT secret**:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

2. **Check database in Supabase**:
   - Go to **Table Editor** to see your data
   - Go to **SQL Editor** to run queries

3. **Monitor on Vercel**:
   - Check **Deployments** for build logs
   - Check **Functions** for API performance

4. **Add custom domain**:
   - Go to Vercel project **Settings** → **Domains**
   - Add your domain (e.g., `invoice.yourdomain.com`)

---

## 🎯 Next Steps

1. ✅ **Deploy now** - It's free!
2. 🔨 **Customize** - Add your company info
3. 🎨 **Brand it** - Change colors/logo
4. 📧 **Email** - Integrate email notifications
5. 📊 **Analytics** - Add usage tracking

---

**Your Invoice App is ready! 🚀**

Go create something awesome! 💪
