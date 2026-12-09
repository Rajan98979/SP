# SP INDUSTRIES — Heavy Doors Manufacturing & Industrial Solutions Platform

A complete, responsive, SEO-ready corporate website, advertising/marketing platform, customer enquiry & quotation desk, and protected Admin Management Console built for **SP INDUSTRIES**.

## Core Architecture & Technology Stack

- **Frontend:** React 18, Vite 6, React Router DOM 6, Tailwind CSS 3, Lucide Icons, Axios
- **Backend:** Node.js, Express.js REST API, PDFKit (dynamic technical datasheets & full product catalogue PDFs)
- **Database:** MongoDB & Mongoose ODM (11 relational/indexed schemas)
- **Auth & Security:** JWT + HTTP-only cookies, `bcryptjs` password hashing, `helmet`, strict CORS, `express-rate-limit`, recursive NoSQL injection scrubbing, `express-validator`, Multer MIME/extension/size validation
- **Media & Email:** Cloudinary image/document uploads (with safe local disk `/uploads` fallback when unconfigured) & Nodemailer SMTP notifications (with safe preview transport fallback in dev)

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

### 2. Configure Environment Variables
Copy `.env.example` into `backend/.env` and adjust values:

```bash
cp .env.example backend/.env
```

Key variables in `backend/.env`:
- `MONGODB_URI`: Your MongoDB connection string (e.g., `mongodb://127.0.0.1:27017/sp_industries` or MongoDB Atlas SRV URI)
- `JWT_SECRET`: Strong random string (`min 64 chars`) for admin session tokens
- `ADMIN_SEED_EMAIL` & `ADMIN_SEED_PASSWORD`: Initial admin account created automatically on first startup when `AUTO_SEED=true`
- `CLOUDINARY_*` (optional): Leave empty locally to store uploads under `backend/uploads/`
- `SMTP_*` (optional): Leave empty locally to preview enquiry & RFQ emails in server logs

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

Default seeded Admin credentials (from `.env.example` — **change immediately after first login**):
- **Email:** `admin@spindustries.com`
- **Password:** `ChangeMe@SP2026!`
- **Admin Login URL:** `http://localhost:5173/admin/login`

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

### Option B: Split Hosting (Vercel/Netlify Frontend + Render/Railway Backend)
1. Deploy `backend/` as a Node web service (`npm start`).
2. Set `VITE_API_BASE_URL=https://api.yourdomain.com/api` in `frontend/` and deploy `frontend/` (`npm run build`, output directory `dist`).
3. Set `CLIENT_URL=https://www.yourdomain.com` on the backend so CORS permits credentials cleanly.

---

## Data Integrity & Placeholder Policy
- **Products:** Sample product entries across all 10 categories carry explicit *Illustrative Engineering Specification* notices until replaced with verified test reports.
- **Projects & Gallery:** Sample installations are explicitly tagged `Demonstration Showcase` until administrators publish verified completed client projects.
- **Certifications, Awards, Client Logos & Testimonials:** Zero fabricated third-party certifications or invented client endorsements are displayed publicly; administrators add genuine verified records and upload PDF documents via the Admin Console.
- **Contact Details:** Editable placeholder contact details can be updated anytime via **Admin Dashboard → Company & SEO Settings**.
