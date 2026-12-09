# SP INDUSTRIES — Heavy Doors Manufacturing & Industrial Solutions Platform

A complete, responsive, SEO-ready corporate website, advertising/marketing platform, customer enquiry & quotation desk, and protected Admin Management Console built for **SP INDUSTRIES**.

## Core Architecture & Technology Stack

- **Frontend:** React 18, Vite 6, React Router DOM 6, Tailwind CSS 3, Lucide Icons, `@supabase/supabase-js`
- **Primary Database, Auth & Storage (Supabase):** PostgreSQL with strict Row Level Security (`private.is_admin()`), Supabase Authentication for private Admin access, and Supabase Storage (`sp-media` bucket)
- **PDF & Optional Fallback API:** Node.js, Express.js REST API, PDFKit (dynamic technical datasheets & full product catalogue PDFs)
- **Separated Admin Portal:** Zero Admin links on the public website; supports dedicated `/admin` console and `admin.spindustries.com` subdomain deployment (`VITE_APP_MODE`)

---

## Project Folder Structure

```text
sp-industries/
├── .env.example
├── package.json
├── README.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/               # Bespoke high-res industrial door renders
│   └── src/
│       ├── assets/
│       ├── components/           # HeroSlider, ProductCard, QuoteModal, EnquiryForm, PromoShowcase, Lightbox, etc.
│       ├── hooks/                # useAuth, useSettings, useSEO
│       ├── layouts/              # PublicLayout, AdminLayout
│       ├── pages/                # Home, About, Products, ProductDetail, Services, Industries, Projects, Clients, Quality, Contact
│       │   └── admin/            # AdminLogin, Dashboard, Products, Categories, Marketing, Enquiries/Quotes, Content, Settings
│       ├── services/             # Axios API layer
│       ├── styles/
│       ├── utils/
│       ├── App.jsx
│       └── main.jsx
└── backend/
    ├── app.js
    ├── server.js
    ├── package.json
    ├── config/                   # db.js, cloudinary.js, mailer.js
    ├── controllers/              # Auth, Products, Categories, Services, Enquiries, Quotations, Projects, Testimonials, Promotions, Newsletter, Settings, Uploads, Dashboard, SEO
    ├── middleware/               # auth.js, errorHandler.js, rateLimiter.js, sanitize.js, upload.js, validate.js
    ├── models/                   # All 11 Mongoose models
    ├── routes/
    ├── services/                 # emailService.js, pdfService.js, uploadService.js
    ├── tests/                    # Automated Node test & Supertest suite
    ├── uploads/
    └── utils/                    # seedData.js, seedRunner.js, slugify.js
```

---

## Quick Start — Local Development

### 1. Prerequisites
- **Node.js** `v18+` (tested on `v24.21.0`)
- **MongoDB** (Local Community Server on `mongodb://127.0.0.1:27017` OR a free **MongoDB Atlas** cluster URI)

### 2. Configure Supabase & Environment Variables

1. In `frontend/.env.local` (never commit secrets — only publishable keys belong in frontend env vars):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
   VITE_APP_MODE=all
   VITE_PUBLIC_SITE_URL=https://spindustries.com
   ```
2. Ensure SQL migrations in `supabase/migrations/` (including `supabase/migrations/2026120901_sp_industries_cms_and_clients.sql`) have been executed in your Supabase SQL Editor to provision CMS tables (`categories`, `products`, `services`, `projects`, `clients`, `testimonials`, `promotions`, `company_settings`), RLS policies, and the `sp-media` Storage bucket.
3. Authorize admin accounts by creating users in **Supabase Authentication → Users** (with Auto Confirm enabled) and inserting their `user_id` into `public.admin_users`.
4. Optionally copy `.env.example` into `backend/.env` for local PDF generation (`PDFKit`) and SMTP email alerts.

### 3. Install Dependencies
From the project root:

```bash
npm run install:all
```

### 4. Seed Initial Data (Optional Manual Trigger)
Starting the backend automatically seeds the database on first run when `AUTO_SEED=true`, or run explicitly:

```bash
npm run seed
```

Default private Admin entry (no public website links point to the Admin Console):
- **Unified Host Admin Login URL:** `http://localhost:5173/admin/login`
- **Dedicated Subdomain Login URL:** `https://admin.spindustries.com/login` (automatically activated when hostname starts with `admin.` or `VITE_APP_MODE=admin`)

### 5. Run Full-Stack Development Servers
Run both Express API (`:5000`) and Vite React app (`:5173`) concurrently:

```bash
npm run dev
```

Or run individually:
```bash
npm run dev:backend
npm run dev:frontend
```

---

## Testing & Verification

Run backend automated tests and frontend production build verification:

```bash
npm test
```

Individual test commands:
- Backend tests: `npm --prefix backend test`
- Frontend production build: `npm --prefix frontend run build`

---

## Production Deployment Instructions

### Option A: Single Unified Node + Express Server (VPS / Render / Railway)
1. Set environment variables (`NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `SITE_URL`, `CLOUDINARY_*`, `SMTP_*`).
2. Install dependencies & build the React production bundle:
   ```bash
   npm run install:all
   npm run build
   ```
3. Start the production Express server (`backend/server.js` automatically serves `frontend/dist` and handles SPA routing, `/sitemap.xml`, `/robots.txt`, and `/api/*`):
   ```bash
   npm start
   ```

### Option B: Separated Public Website + Admin Subdomain (Recommended Production Setup)

Deploy the public website (`spindustries.com`) completely isolated from the Admin Portal (`admin.spindustries.com`):

1. **Public Website Deployment (`https://spindustries.com`):**
   - Set `VITE_APP_MODE=public`, `VITE_SUPABASE_URL=...`, `VITE_SUPABASE_PUBLISHABLE_KEY=...`
   - Build `frontend/` (`npm --prefix frontend run build`, output `frontend/dist`)
   - All `/admin` routes are disabled completely in this build and return the 404 page.
2. **Private Admin Portal Deployment (`https://admin.spindustries.com`):**
   - Set `VITE_APP_MODE=admin`, `VITE_PUBLIC_SITE_URL=https://spindustries.com`, `VITE_SUPABASE_URL=...`, `VITE_SUPABASE_PUBLISHABLE_KEY=...`
   - Deploy `frontend/dist` to `admin.spindustries.com` (CNAME pointing to your host).
   - Admin Login lives at `/login` and Dashboard at `/`; unauthenticated visitors are redirected automatically to `/login`.
3. **Optional Express API (`backend/`):**
   - Deploy `backend/` (`npm start`) for server-side PDF datasheet generation (`/api/products/:slug/brochure.pdf`, `/api/products/catalogue.pdf`) and set `VITE_API_BASE_URL=https://api.spindustries.com/api`.

---

## Data Integrity & Placeholder Policy
- **Products:** Sample product entries across all 10 categories carry explicit *Illustrative Engineering Specification* notices until replaced with verified test reports.
- **Projects & Gallery:** Sample installations are explicitly tagged `Demonstration Showcase` until administrators publish verified completed client projects.
- **Certifications, Awards, Client Logos & Testimonials:** Zero fabricated third-party certifications or invented client endorsements are displayed publicly; administrators add genuine verified records and upload PDF documents via the Admin Console.
- **Contact Details:** Editable placeholder contact details can be updated anytime via **Admin Dashboard → Company & SEO Settings**.
