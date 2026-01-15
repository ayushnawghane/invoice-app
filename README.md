# Invoice App - Next.js Version

A full-stack invoicing application built with Next.js, Supabase (PostgreSQL), and deployed on Vercel.

## 🚀 Quick Start for Free Vercel Deployment

Follow complete deployment guide: **[VERCEL_DEPLOYMENT.md](../VERCEL_DEPLOYMENT.md)**

## 📋 Features

- User authentication with JWT tokens
- Role-based access control (Admin, Accountant, Viewer)
- Create, edit, and delete invoices
- PDF generation for invoices
- Invoice versioning and history
- Audit logging
- Search and filter invoices
- Responsive design with Tailwind CSS
- **100% FREE** deployment on Vercel + Supabase

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL) - **FREE**
- **Authentication**: JWT tokens
- **PDF Generation**: @react-pdf/renderer
- **Deployment**: Vercel (free tier)

## 📦 Installation

```bash
cd nextjs-app
npm install
```

## 🔧 Configuration

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
JWT_SECRET=your-jwt-secret
NODE_ENV=development
```

## 🏃 Running Locally

```bash
npm run dev
```

Visit `http://localhost:3000`

## 🏗️ Project Structure

```
nextjs-app/
├── app/
│   ├── api/
│   │   ├── auth/
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── me/
│   │   ├── invoices/
│   │   │   ├── [id]/
│   │   │   │   ├── pdf/
│   │   │   │   ├── restore/
│   │   │   │   ├── versions/
│   │   │   │   ├── edit/
│   │   │   │   └── page.tsx
│   │   │   ├── new/
│   │   │   └── page.tsx
│   │   └── pdf-generate/
│   ├── invoices/
│   ├── login/
│   ├── register/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Header.tsx
│   └── Footer.tsx
├── contexts/
│   └── AuthContext.tsx
├── lib/
│   ├── db.ts
│   ├── auth.ts
│   ├── middleware.ts
│   └── models/
│       ├── User.ts
│       ├── Invoice.ts
│       └── AuditLog.ts
└── package.json
```

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Invoices
- `GET /api/invoices` - List invoices (with pagination, search, filters)
- `GET /api/invoices/:id` - Get invoice details
- `POST /api/invoices` - Create new invoice (admin, accountant)
- `PUT /api/invoices/:id` - Update invoice (admin, accountant)
- `DELETE /api/invoices/:id` - Delete invoice
- `POST /api/invoices/:id/restore` - Restore deleted invoice (admin)
- `GET /api/invoices/:id/versions` - Get invoice history
- `GET /api/invoices/:id/pdf` - Download invoice PDF

## 👥 User Roles

### Admin
- Full access to all features
- Hard delete invoices
- Manage users
- Restore deleted invoices

### Accountant
- Create and edit invoices
- Soft delete invoices
- Generate and download PDFs

### Viewer
- Read-only access
- View and download invoices

## 🗄️ Database Schema

See the SQL schema in [VERCEL_DEPLOYMENT.md](../VERCEL_DEPLOYMENT.md)

## 🚀 Deploy to Vercel

1. **Create Supabase project** (100% FREE)
   - Sign up at supabase.com
   - Create project named `invoice-app`
   - Run SQL schema from `supabase-schema.sql`

2. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/invoice-app.git
   git push -u origin main
   ```

3. **Deploy to Vercel**
   - Go to vercel.com
   - Import your GitHub repository
   - Add environment variables (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, JWT_SECRET)
   - Deploy!

See full guide: [VERCEL_DEPLOYMENT.md](../VERCEL_DEPLOYMENT.md)

## 💰 Why Supabase?

- ✅ **100% FREE** - 500MB database, 50MB storage
- ✅ **PostgreSQL** - Better than MySQL
- ✅ **Built-in Auth** - Optional upgrade to Supabase Auth
- ✅ **Row Level Security** - Database-level security
- ✅ **Real-time** - Live subscriptions
- ✅ **Auto Backups** - 7-day retention
- ✅ **Great with Vercel** - Perfect integration

## 📄 License

MIT

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
