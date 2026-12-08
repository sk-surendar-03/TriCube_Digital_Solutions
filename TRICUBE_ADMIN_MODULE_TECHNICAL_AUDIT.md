# TriCube Digital Solutions — Admin Module Technical Audit

**Document type:** Phase 0 — Read-Only Technical Audit and Implementation Plan  
**Prepared for:** TriCube Digital Solutions Project Owner  
**Repository:** https://github.com/sk-surendar-03/TriCube_Digital_Solutions  
**Current website:** https://tricube-digital-solutions-gilt.vercel.app/  
**Project directory:** `C:\Users\UNITED\OneDrive\Desktop\tricube_landing_page`  
**Audit date:** 2026-12-06  
**Status:** Awaiting project-owner approval before Phase 1 begins

> **Legend:** ✅ Verified fact | ⚠️ Assumption | 🔲 Unknown — confirmation required | 💡 Recommendation

---

## 1. Executive Summary

The TriCube Digital Solutions website is a **pure static single-page application** built with React 18, Vite 5 and React Router v7. It has no backend, no database, no API endpoints, and no server-side logic whatsoever. The contact form opens the visitor's local email client via `mailto:` and does not store any data.

Adding a secure Admin Module requires building an entirely new backend service. The recommended stack is **Node.js + Express.js + Prisma ORM + MySQL 8**, hosted separately from the Vercel frontend. The frontend `/admin` route will be a new React subtree inside the existing SPA, completely isolated from public pages and protected by server-side session authentication.

**Phase 1 scope (minimum viable admin):** Admin login, enquiry management (capture form submissions to database, display in a dashboard), enquiry status tracking, internal notes, CSV export, and admin profile + password change.

**Key risks:** No backend exists; it must be built from scratch. MySQL hosting must be provisioned. The contact form must be extended to POST to a new API without breaking the existing `mailto:` path. All of this requires explicit approval and careful sequential delivery.

---

## 2. Existing Frontend Architecture

### 2.1 Directory Structure

```
tricube_landing_page/
├── public/
│   ├── favicon.png
│   └── assets/
│       ├── logo.png
│       ├── tricube-emblem.png
│       ├── hero-video.mp4
│       ├── hero-poster.jpg
│       ├── about-hero.png
│       ├── contact-hero.png
│       ├── 2.png
│       └── clients/
│           ├── hawklyn-tech.png (+ variants)
│           ├── skillup.png (+ variants)
│           └── jas-3d-printing.png (+ variants)
├── src/
│   ├── main.jsx                          ← React entry point
│   ├── App.jsx                           ← Router + providers
│   ├── styles/
│   │   └── global.css                    ← Single global stylesheet
│   ├── context/
│   │   └── CookieConsentContext.jsx      ← Cookie consent state
│   ├── components/
│   │   ├── common/
│   │   │   └── ScrollToTop.jsx
│   │   ├── layout/
│   │   │   ├── Navbar.jsx
│   │   │   └── Footer.jsx
│   │   └── ui/
│   │       ├── PillNav.jsx / .css
│   │       ├── TextType.jsx / .css
│   │       ├── CountUp.jsx
│   │       ├── CookieConsentBanner.jsx
│   │       ├── CookieSettingsModal.jsx
│   │       └── SkillUpPromotion.jsx / .css
│   ├── sections/                         ← Page section components
│   │   ├── Hero.jsx
│   │   ├── AboutWhyUs.jsx
│   │   ├── ServicesPractice.jsx
│   │   ├── CoreExpertise.jsx
│   │   ├── ImpactStats.jsx
│   │   ├── Approach.jsx
│   │   ├── Industries.jsx
│   │   ├── ClientsMarquee.jsx
│   │   └── ContactCTA.jsx
│   ├── pages/
│   │   ├── HomePage.jsx
│   │   ├── AboutPage.jsx
│   │   ├── ContactPage.jsx
│   │   ├── PrivacyPolicyPage.jsx
│   │   └── NotFoundPage.jsx
│   └── data/
│       ├── services.js
│       ├── industries.js
│       ├── stats.js
│       └── about.js
├── package.json
├── vite.config.js
└── vercel.json
```

✅ **No `server/`, `api/`, `backend/` or `db/` directories exist.**  
✅ **No `.env` or `.env.local` files exist.**  
✅ **No `prisma/` directory or schema exists.**

### 2.2 Application Entry Point

`src/main.jsx` renders `<BrowserRouter><App /></BrowserRouter>` into `#root` and imports `src/styles/global.css`.

### 2.3 React Router Configuration

✅ **Verified routes in `src/App.jsx`:**

| Path | Component | Notes |
|------|-----------|-------|
| `/` | `HomePage` | Hero video, services, marquee |
| `/about` | `AboutPage` | Company information |
| `/contact` | `ContactPage` | Contact form + social links |
| `/privacy-policy` | `PrivacyPolicyPage` | GDPR/cookie policy |
| `*` | `NotFoundPage` | 404 fallback |

**Global wrappers** applied to every public route: `Navbar`, `Footer`, `CookieConsentBanner`, `CookieConsentModal`, `ScrollToTop`.

### 2.4 Navigation Structure

- **Desktop:** Transparent overlay pill-nav on pages with hero images (`/`, `/about`, `/contact`, `/privacy-policy`). Transitions to solid navy on scroll.
- **Mobile:** Hamburger button → right-side navy drawer.
- **Nav items:** Services, Industries, How we work (all hash-scroll on homepage), About (page link), Contact Us (button).

### 2.5 CSS Architecture

✅ Single global stylesheet: `src/styles/global.css`.  
✅ Inline `style={{}}` props for component-scoped rules.  
✅ Per-component `.css` files for `PillNav`, `TextType`, `SkillUpPromotion`.  
✅ No CSS modules, no Tailwind, no Sass.  
✅ Google Fonts: **Fraunces** (display serif) + **Plus Jakarta Sans** (body/UI).  
✅ Brand colours: Navy `#14264F`, Teal `#1F7A6E`, Amber `#C98A1B`.

### 2.6 Existing Dependencies

✅ **Runtime dependencies (from `package.json`):**

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | ^18.3.1 | UI framework |
| `react-dom` | ^18.3.1 | DOM rendering |
| `react-router-dom` | ^7.18.5 | Client-side routing |
| `gsap` | ^3.15.1 | TextType animation |
| `aos` | ^2.3.4 | Scroll-reveal animations |

✅ **Dev dependencies:**

| Package | Version | Purpose |
|---------|---------|---------|
| `vite` | ^5.4.11 | Build tool |
| `@vitejs/plugin-react` | ^4.3.4 | Vite React support |

**No backend packages, no authentication libraries, no HTTP client, no database drivers.**

### 2.7 Build Configuration

✅ `vite.config.js` is minimal: `@vitejs/plugin-react` plugin, dev server on port 5173.  
✅ Build output: `dist/` directory (standard Vite SPA bundle).  
✅ `vercel.json` has a single SPA rewrite rule: all routes → `/index.html`. This is correct for React Router client-side routing.

### 2.8 Introducing the `/admin` Route

The `/admin` route can be added to `App.jsx` as a new nested `<Route>` without touching any existing routes.

```jsx
// PROPOSED ADDITION — not implemented yet
<Route path="/admin/*" element={<AdminApp />} />
```

`AdminApp` will be a separate React subtree with its own layout (no public Navbar/Footer), its own auth guard, and its own sub-routes (`/admin/login`, `/admin/dashboard`, `/admin/enquiries`, etc.). The public routes remain completely unchanged.

**Important:** The `/admin` React route is UI-only. Backend authentication middleware on the Express API is the actual security layer. The React guard only controls what is rendered — it does not substitute for server-side auth.

---

## 3. Contact Form Data-Flow Audit

### 3.1 Form Fields

✅ **Verified fields in `src/pages/ContactPage.jsx`:**

| Field | ID | Type | Required | Validation |
|-------|----|------|----------|-----------|
| Full Name | `fullName` | text | Yes | Min 2 chars |
| Email Address | `email` | email | Yes | Regex format |
| Phone Number | `phone` | tel | Yes | 7–15 digits |
| Organization | `organization` | text | No | None |
| Enquiry Type | `enquiryType` | select | Yes | Must match 7 categories |
| Subject | `subject` | text | Yes | Min 3 chars |
| Message | `message` | textarea | Yes | Min 10 chars |
| Privacy Consent | `consent` | checkbox | Yes | Must be true |

**Enquiry categories:** Software Development, Web Application Development, Enterprise Solutions, IT Training, Corporate Training, Internship / Career Enquiry, General Enquiry.

### 3.2 Submission Handler

✅ **Current data flow:**

```
Visitor fills form
  → Client-side validation (all fields)
    → Build mailto: URL with subject + formatted body
      → window.location.href = mailtoUrl
        → Browser opens visitor's local email client (pre-filled)
          → Visitor clicks Send in their own email client
            → Email arrives at contact@tricubedigitalsolutions.com
```

✅ **No HTTP request is made.** No API endpoint exists.  
✅ **No data is stored anywhere** — not in localStorage, not in a database, not in any third-party service.  
✅ The form has a "submission banner" UI that tells the visitor to click Send in their email client.  
✅ A "Copy Enquiry Details" button copies the formatted email body to clipboard.

### 3.3 Current Security Limitations

| Issue | Severity |
|-------|----------|
| No server-side validation | Medium — client JS can be bypassed |
| No CSRF protection | Low — no backend means no session to hijack |
| No spam/bot protection (no CAPTCHA, no honeypot) | Medium |
| No rate limiting | Low — no server to rate-limit |
| No duplicate submission prevention | Low — each submission opens email client |
| Submissions depend on visitor having a mail client | Medium — usability risk |

### 3.4 Recommended Data Flow After Phase 1

```
Visitor fills form
  → Client-side validation (unchanged)
    → POST /api/contact (new API call)
      → Express: validate + sanitize server-side
        → Prisma: INSERT into contact_enquiries table
          → Nodemailer: send email to contact@tricubedigitalsolutions.com
            → API returns { success: true }
              → Frontend: show success banner (enhanced)
              → Frontend: also attempt mailto: (optional fallback)
```

**Preservation guarantee:** The `mailto:` path can be kept as a fallback or removed when the API is confirmed working. The form UI, field names, validation logic, and success state remain unchanged.

---

## 4. Existing Backend / API Findings

✅ **No backend exists.** There are no:

- `server/`, `api/`, `express/`, `backend/` directories.
- Node.js server files (`server.js`, `app.js`, `index.js` at project root).
- Express or Fastify configuration.
- Database connection files.
- Prisma schema or migration files.
- Authentication middleware.
- API route handlers.
- `.env` or `.env.example` files.
- Environment variable references in source code.

The entire project is a frontend-only Vite SPA.

**A backend must be created from scratch.** See Section 7 for the recommended architecture.

---

## 5. Database Availability Findings

✅ **No database exists.** There are no:

- MySQL connection strings.
- Prisma schema (`prisma/schema.prisma`).
- Migration files.
- Seed data files.
- Database credentials anywhere in the codebase.

🔲 **Unknown:** Whether the project owner has an existing MySQL 8 hosting account or server.  
🔲 **Unknown:** Whether a local MySQL 8 server is available for development.

A MySQL 8 database must be provisioned. See Section 6 for hosting options.

---

## 6. Hosting Feasibility Analysis

### 6.1 Current Setup

✅ **Frontend:** Vercel (static site hosting, CDN delivery).  
✅ **Connected to GitHub:** `vercel.json` present; Vercel is configured for SPA routing.  
⚠️ **Assumption:** GitHub push triggers automatic Vercel deployment (standard Vercel behaviour).

### 6.2 Why the Backend Cannot Run on Vercel

Vercel is a **serverless/static** platform. It supports:
- Vercel Serverless Functions (Node.js, edge runtime).
- **Does NOT support:** Persistent processes (Express server), TCP connections (MySQL), Prisma connection pooling with `DATABASE_URL`, persistent state between requests.

Prisma with MySQL requires a persistent TCP connection to the database. Vercel serverless functions have a cold-start connection overhead that makes direct MySQL connections unreliable. PlanetScale (MySQL-compatible) with Prisma's data proxy is an alternative, but adds complexity.

**Recommendation:** Host the Express API and MySQL on a separate persistent service.

### 6.3 Hosting Options Comparison

| Option | Type | Express | MySQL | Prisma | Cost | Notes |
|--------|------|---------|-------|--------|------|-------|
| **Railway** (💡 Recommended) | PaaS | ✅ | ✅ MySQL 8 plugin | ✅ | Free tier + ~$5/mo | One-click MySQL, persistent Node process, easy env vars |
| **Render** | PaaS | ✅ | ✅ (PostgreSQL native, MySQL via add-on) | ✅ | Free tier (sleeps) + ~$7/mo | MySQL less native than PostgreSQL |
| **DigitalOcean App Platform** | PaaS | ✅ | ✅ Managed DB | ✅ | ~$12/mo for app + $15/mo DB | More reliable for production |
| **AWS EC2 / Lightsail** | IaaS | ✅ | ✅ | ✅ | ~$5–$20/mo | Full control, more ops work |
| **Heroku** | PaaS | ✅ | ✅ (ClearDB add-on) | ✅ | Paid only (~$7+/mo) | No free tier since 2022 |
| **PlanetScale** | MySQL SaaS | ❌ (separate backend needed) | ✅ Serverless MySQL | ✅ via proxy | Free tier | No foreign keys; works on Vercel Functions |
| **Vercel Functions only** | Serverless | ⚠️ Limited | ❌ Direct MySQL | ❌ Prisma connection issues | Included | Not recommended for MySQL |

### 6.4 Recommended Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Visitor Browser                                                │
└─────────────────────────────┬───────────────────────────────────┘
                              │ HTTPS
              ┌───────────────▼────────────────┐
              │  Vercel CDN (existing)          │
              │  Frontend: React + Vite SPA     │
              │  Domain: tricube...vercel.app   │
              └───────────────┬────────────────┘
                              │ HTTPS API calls to api.tricubedigitalsolutions.com
              ┌───────────────▼────────────────┐
              │  Railway (new)                  │
              │  Node.js + Express API          │
              │  Port: 443 (HTTPS via Railway)  │
              └───────────────┬────────────────┘
                              │ TCP (private network)
              ┌───────────────▼────────────────┐
              │  Railway MySQL 8 Plugin (new)   │
              │  Managed, backed up by Railway  │
              └────────────────────────────────┘
```

### 6.5 Environment Variables and Secrets

- Backend secrets stored in Railway environment variables (never in code).
- Frontend communicates with backend via a single `VITE_API_BASE_URL` env variable on Vercel.
- Never expose `DATABASE_URL`, JWT secrets, or admin credentials to the frontend build.

### 6.6 Database Backups

- Railway MySQL: automated daily backups included.
- Supplementary: `mysqldump` via scheduled Railway cron job, stored to Railway volume or S3.

---

## 7. Recommended Technical Architecture

### 7.1 Backend Stack

| Layer | Technology | Reason |
|-------|-----------|--------|
| Runtime | Node.js 20 LTS | Compatible with Vite/React ecosystem |
| Framework | Express.js 4 | Lightweight, well-documented, widely deployed |
| ORM | Prisma 5 | Type-safe MySQL queries, migration management |
| Database | MySQL 8 | As specified |
| Auth sessions | `express-session` + `connect-mysql2` store | Server-side sessions; sessions persisted to MySQL |
| Password hashing | Argon2id (`argon2` npm) | Preferred; bcrypt acceptable alternative |
| Input validation | `express-validator` | Server-side field validation |
| Email | Nodemailer + Gmail SMTP or SendGrid | Transactional email for enquiry notifications |
| Rate limiting | `express-rate-limit` | Login and API rate limiting |
| CORS | `cors` npm | Restrict to Vercel frontend origin |
| Logging | `morgan` (HTTP) + `winston` (application) | Structured logging |
| Security headers | `helmet` | Standard HTTP security headers |
| CSRF | `csurf` or double-submit cookie | Required for session-based auth |

### 7.2 Backend Directory Structure (Proposed)

```
tricube-api/                          ← New separate repository
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── app.js                        ← Express app configuration
│   ├── server.js                     ← HTTP server entry point
│   ├── config/
│   │   ├── database.js               ← Prisma client
│   │   └── session.js                ← Session configuration
│   ├── middleware/
│   │   ├── auth.js                   ← requireAdmin middleware
│   │   ├── rateLimiter.js
│   │   └── validate.js
│   ├── routes/
│   │   ├── auth.js                   ← /api/auth/login, /logout
│   │   ├── enquiries.js              ← /api/admin/enquiries
│   │   ├── contact.js                ← /api/contact (public POST)
│   │   └── admin/
│   │       ├── social.js
│   │       ├── promotions.js
│   │       └── clients.js
│   └── services/
│       ├── emailService.js
│       └── activityLogService.js
├── .env.example
└── package.json
```

### 7.3 Admin Route in Frontend (Proposed)

```jsx
// src/App.jsx — ADDITION ONLY, no existing code changes
import { lazy, Suspense } from 'react';
const AdminApp = lazy(() => import('./admin/AdminApp'));

// Inside <Routes>:
<Route path="/admin/*" element={
  <Suspense fallback={<div>Loading...</div>}>
    <AdminApp />
  </Suspense>
} />
```

The admin bundle is lazy-loaded, keeping the public SPA bundle size unchanged. The `AdminApp` component has its own layout (no public Navbar/Footer) and its own React Router sub-routes.

---

## 8. Proposed Admin Routing

| Route | Component | Auth Required |
|-------|-----------|--------------|
| `/admin` | Redirect → `/admin/login` or `/admin/dashboard` | — |
| `/admin/login` | `AdminLogin` | No |
| `/admin/dashboard` | `AdminDashboard` | Yes |
| `/admin/enquiries` | `EnquiryList` | Yes |
| `/admin/enquiries/:id` | `EnquiryDetail` | Yes |
| `/admin/social` | `SocialMediaManager` | Yes |
| `/admin/promotions` | `PromotionManager` | Yes |
| `/admin/clients` | `ClientLogoManager` | Yes |
| `/admin/content` | `WebsiteContentManager` | Yes |
| `/admin/settings` | `SiteSettings` | Yes |
| `/admin/profile` | `AdminProfile` | Yes |
| `/admin/activity-logs` | `ActivityLogs` | Yes |

**Route protection pattern:**

```jsx
// src/admin/guards/AdminRoute.jsx
export function AdminRoute({ children }) {
  const { isAuthenticated, isChecking } = useAdminAuth();
  if (isChecking) return <AdminLoadingScreen />;
  if (!isAuthenticated) return <Navigate to="/admin/login" replace />;
  return children;
}
```

The `useAdminAuth` hook calls `GET /api/auth/me` on mount to verify the server-side session. If the session cookie is invalid or expired, the backend returns 401 and the user is redirected to login. **React-side hiding is not the security layer — the API middleware is.**

---

## 9. Proposed Database Schema

### 9.1 Phase 1 — Required Tables

#### `admin_users`

```sql
-- Prisma equivalent
model AdminUser {
  id              Int       @id @default(autoincrement())
  email           String    @unique @db.VarChar(255)
  password_hash   String    @db.VarChar(255)   -- Argon2id hash
  display_name    String    @db.VarChar(100)
  role            String    @default("super_admin") @db.VarChar(50)
  is_active       Boolean   @default(true)
  last_login_at   DateTime?
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updatedAt

  activity_logs   AdminActivityLog[]

  @@index([email])
  @@map("admin_users")
}
```

#### `contact_enquiries`

```sql
model ContactEnquiry {
  id              Int       @id @default(autoincrement())
  full_name       String    @db.VarChar(150)
  email           String    @db.VarChar(255)
  phone           String    @db.VarChar(30)
  organization    String?   @db.VarChar(150)
  enquiry_type    String    @db.VarChar(100)
  subject         String    @db.VarChar(300)
  message         String    @db.Text
  status          String    @default("new") @db.VarChar(50)
  -- status values: new | read | in_progress | resolved | spam | archived
  source_ip       String?   @db.VarChar(45)   -- IPv4 or IPv6
  user_agent      String?   @db.VarChar(500)
  submitted_at    DateTime  @default(now())
  updated_at      DateTime  @updatedAt

  notes           EnquiryNote[]

  @@index([status])
  @@index([submitted_at])
  @@index([email])
  @@map("contact_enquiries")
}
```

#### `enquiry_notes`

```sql
model EnquiryNote {
  id              Int       @id @default(autoincrement())
  enquiry_id      Int
  admin_id        Int
  note            String    @db.Text
  created_at      DateTime  @default(now())

  enquiry         ContactEnquiry @relation(fields: [enquiry_id], references: [id], onDelete: Cascade)
  admin           AdminUser      @relation(fields: [admin_id], references: [id])

  @@index([enquiry_id])
  @@map("enquiry_notes")
}
```

#### `admin_activity_logs`

```sql
model AdminActivityLog {
  id              Int       @id @default(autoincrement())
  admin_id        Int?      -- Null for failed login attempts
  action          String    @db.VarChar(100)
  -- Examples: login_success, login_failure, logout,
  --           enquiry_status_changed, note_added, password_changed
  target_type     String?   @db.VarChar(50)   -- e.g. "enquiry"
  target_id       Int?
  details         Json?
  ip_address      String?   @db.VarChar(45)
  created_at      DateTime  @default(now())

  admin           AdminUser? @relation(fields: [admin_id], references: [id], onDelete: SetNull)

  @@index([admin_id])
  @@index([created_at])
  @@map("admin_activity_logs")
}
```

### 9.2 Phase 2 Tables

#### `social_links`

```sql
model SocialLink {
  id              Int       @id @default(autoincrement())
  platform        String    @unique @db.VarChar(50)
  -- Values: whatsapp | instagram | linkedin
  url             String    @db.VarChar(1000)
  label           String?   @db.VarChar(150)
  is_active       Boolean   @default(true)
  display_order   Int       @default(0)
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updatedAt

  @@map("social_links")
}
```

WhatsApp row also stores the prefilled message text. The frontend fetches social links from the API instead of hardcoding them.

#### `promotions`

```sql
model Promotion {
  id              Int       @id @default(autoincrement())
  name            String    @db.VarChar(100)   -- e.g. "SkillUp"
  is_active       Boolean   @default(true)
  heading         String    @db.VarChar(200)
  description     String    @db.VarChar(500)
  cta_label       String    @db.VarChar(100)
  cta_url         String    @db.VarChar(1000)
  logo_path       String?   @db.VarChar(500)
  badge_text      String?   @db.VarChar(50)
  scroll_threshold Int      @default(300)
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updatedAt

  events          PromotionEvent[]

  @@map("promotions")
}
```

#### `promotion_events`

```sql
model PromotionEvent {
  id              Int       @id @default(autoincrement())
  promotion_id    Int
  event_type      String    @db.VarChar(50)
  -- Values: impression | click | dismiss
  session_id      String?   @db.VarChar(100)
  occurred_at     DateTime  @default(now())

  promotion       Promotion @relation(fields: [promotion_id], references: [id], onDelete: Cascade)

  @@index([promotion_id, event_type])
  @@index([occurred_at])
  @@map("promotion_events")
}
```

#### `client_logos`

```sql
model ClientLogo {
  id              Int       @id @default(autoincrement())
  name            String    @db.VarChar(100)
  logo_path       String    @db.VarChar(500)
  website_url     String?   @db.VarChar(1000)
  alt_text        String    @db.VarChar(150)
  is_active       Boolean   @default(true)
  display_order   Int       @default(0)
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updatedAt

  @@map("client_logos")
}
```

### 9.3 Phase 3+ Tables

#### `website_content`

```sql
model WebsiteContent {
  id              Int       @id @default(autoincrement())
  key             String    @unique @db.VarChar(100)
  -- Examples: hero_tagline, impact_stat_students, impact_stat_courses
  value           String    @db.Text
  label           String    @db.VarChar(150)   -- Human-readable admin label
  updated_at      DateTime  @updatedAt
  updated_by      Int?

  @@map("website_content")
}
```

#### `site_settings`

```sql
model SiteSetting {
  id              Int       @id @default(autoincrement())
  key             String    @unique @db.VarChar(100)
  value           String    @db.Text
  label           String    @db.VarChar(150)
  is_public       Boolean   @default(false)
  updated_at      DateTime  @updatedAt

  @@map("site_settings")
}
```

---

## 10. Authentication and Security Architecture

### 10.1 Password Storage

- **Algorithm:** Argon2id (npm `argon2`). Parameters: memory cost 65536 KB, time cost 3, parallelism 4.
- **Fallback:** bcrypt with rounds ≥ 12 if Argon2 compilation fails on host.
- ✅ Plaintext passwords are never stored.
- ✅ Credentials are never hardcoded. The initial admin account is created by a one-time secure seed script run manually.

### 10.2 Session Authentication

Server-side sessions via `express-session` with MySQL session store (`express-mysql-session`).

```
Admin Login POST /api/auth/login
  → Validate email + password (server-side, never client-side only)
  → Load AdminUser from DB by email
  → Argon2id verify(storedHash, submittedPassword)
  → If match: regenerate session ID → set req.session.adminId
  → Set-Cookie: HttpOnly; Secure; SameSite=Strict; Max-Age=86400
  → Return { success: true }
```

### 10.3 Cookie Security

| Attribute | Value | Reason |
|-----------|-------|--------|
| `HttpOnly` | true | JavaScript cannot read the cookie |
| `Secure` | true (production) | HTTPS only |
| `SameSite` | `Strict` | CSRF protection for same-site form submissions |
| `Max-Age` | 86400 (24h) | Session expires after 1 day of inactivity |

### 10.4 CSRF Protection

With `SameSite=Strict`, cross-site CSRF attacks are blocked for modern browsers. For belt-and-suspenders, state-changing API endpoints also check a `X-Requested-With: XMLHttpRequest` header (simple custom header CSRF protection, effective without double-submit token complexity since the frontend is a known SPA).

### 10.5 Rate Limiting

```js
// Login endpoint: 5 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { error: 'Too many login attempts. Try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
```

Failed login attempts are logged to `admin_activity_logs` with the IP address.

### 10.6 Authorization Middleware

```js
// Every admin API route uses this middleware
export async function requireAdmin(req, res, next) {
  if (!req.session?.adminId) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const admin = await prisma.adminUser.findUnique({
    where: { id: req.session.adminId, is_active: true }
  });
  if (!admin) {
    req.session.destroy();
    return res.status(401).json({ error: 'Session invalid' });
  }
  req.admin = admin;
  next();
}
```

### 10.7 Input Validation

All API inputs validated server-side using `express-validator`. Prisma parameterized queries prevent SQL injection — no raw SQL strings with user input.

### 10.8 Logout

```js
// POST /api/auth/logout
app.post('/api/auth/logout', requireAdmin, (req, res) => {
  const adminId = req.session.adminId;
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    logActivity(adminId, 'logout', req);
    res.json({ success: true });
  });
});
```

### 10.9 Password Change

Admin can change their password from the Admin Profile page. Requires current password verification before accepting a new password.

### 10.10 Security Headers (`helmet`)

```js
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'", process.env.FRONTEND_ORIGIN],
    }
  }
}));
```

### 10.11 CORS

```js
app.use(cors({
  origin: process.env.FRONTEND_ORIGIN,  // e.g. https://tricube...vercel.app
  credentials: true,                      // Required for cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
}));
```

### 10.12 Principle of Least Exposure

- `/api/contact` — public POST, rate-limited, no auth required.
- `/api/auth/login` — public POST, rate-limited.
- `/api/auth/me`, `/api/auth/logout` — session required.
- `/api/admin/*` — all routes require `requireAdmin` middleware.
- **Database credentials, session secrets, and API keys exist only in Railway environment variables.** They are never in source code, never in `git`, never sent to the frontend.

---

## 11. Admin Dashboard Structure

### 11.1 Layout

```
┌──────────────────────────────────────────────────────────┐
│  Admin Header: TRICUBE logo | "Admin" badge | User menu  │
├──────────────┬───────────────────────────────────────────┤
│  Sidebar     │  Main Content Area                        │
│              │                                           │
│  Dashboard   │  Page title + breadcrumb                  │
│  Enquiries ● │                                           │
│  Social      │  Content (table / form / cards)           │
│  Promotions  │                                           │
│  Clients     │                                           │
│  Content     │                                           │
│  Settings    │                                           │
│  ──────────  │                                           │
│  Profile     │                                           │
│  Logs        │                                           │
│  ──────────  │                                           │
│  Logout      │                                           │
└──────────────┴───────────────────────────────────────────┘
```

### 11.2 Dashboard Cards (Phase 1)

| Card | Metric |
|------|--------|
| Total Enquiries | Count of all submissions |
| New Enquiries | Status = "new" |
| In Progress | Status = "in_progress" |
| Resolved | Status = "resolved" |

Cards are navy `#14264F` background, teal accent lines, white text. Numbers use Fraunces serif. Counts link through to filtered enquiry list.

### 11.3 Enquiry Table

Columns: ID | Name | Email | Type | Subject | Status badge | Date | Actions  
Sortable: Date, Status, Type  
Filterable: Status dropdown, Type dropdown, Date range  
Searchable: Name, Email, Subject (server-side)  
Pagination: 25 per page  
Export: CSV button (all filtered results)

**Status badges:**

| Status | Colour |
|--------|--------|
| New | Teal `#1F7A6E` |
| Read | Navy muted |
| In Progress | Amber `#C98A1B` |
| Resolved | Green |
| Spam | Red |
| Archived | Grey |

### 11.4 Enquiry Detail View

Left column: full enquiry fields (read-only), status selector, internal notes thread.  
Right column: admin actions (change status, add note, download as PDF).

### 11.5 Responsive Admin Layout

- Desktop (≥1024px): sidebar + content side-by-side.
- Tablet (768–1023px): collapsible sidebar (hamburger).
- Mobile (<768px): full-width, sidebar as bottom sheet or top menu.

Admin panel does not need to match the public site's exact CSS — it uses the same brand colours but can have its own CSS module structure internally.

---

## 12. Phased Development Roadmap

### Phase 1 — Admin Foundation and Enquiry Management

**Estimated effort:** 3–4 weeks

**Goal:** Admin can log in, see all contact enquiries, manage their status, add notes, and export data.

#### Frontend requirements
- `src/admin/` subdirectory (new, isolated).
- `AdminApp.jsx` with sub-router.
- `AdminRoute` auth guard.
- Pages: Login, Dashboard, EnquiryList, EnquiryDetail, AdminProfile.
- API client (`src/admin/api/client.js`) using `fetch` with `credentials: 'include'`.
- Admin CSS (can be separate from public global.css).

#### Backend requirements
- Express app + server.js.
- `POST /api/auth/login` with Argon2id + rate limiter.
- `GET /api/auth/me`.
- `POST /api/auth/logout`.
- `POST /api/contact` (public — capture enquiry to DB, send email notification).
- `GET /api/admin/enquiries` (paginated, filtered, searched).
- `GET /api/admin/enquiries/:id`.
- `PATCH /api/admin/enquiries/:id/status`.
- `POST /api/admin/enquiries/:id/notes`.
- `GET /api/admin/enquiries/export.csv`.
- `GET /api/admin/profile`.
- `PUT /api/admin/profile/password`.
- `requireAdmin` middleware on all `/api/admin/*` routes.

#### Database requirements
- `admin_users` table (seed with one Super Admin).
- `contact_enquiries` table.
- `enquiry_notes` table.
- `admin_activity_logs` table.
- MySQL session store table (auto-created by `express-mysql-session`).

#### Dependencies
- Node.js 20 + Express 4.
- Prisma 5 + `@prisma/client`.
- `argon2`, `express-session`, `express-mysql-session`.
- `express-rate-limit`, `helmet`, `cors`, `express-validator`.
- `nodemailer`.
- `morgan`, `winston`.

#### Security considerations
- Session secret from env var (min 64 chars, random).
- Argon2id password hashing.
- Login rate limiting.
- All activity logged.
- CORS restricted to Vercel origin.
- HTTP security headers.

#### Testing requirements
- Unit tests: password hashing, session validation, Argon2 verify.
- Integration tests: login/logout flow, enquiry creation, status update.
- Manual: form submission end-to-end, email notification received.

#### Risks
- Email delivery configuration (Gmail SMTP limits, SPF/DKIM setup).
- MySQL connection reliability on Railway free tier.
- Contact form dual-path (mailto + API) requires careful UX handling.

---

### Phase 2 — Website Management

**Estimated effort:** 2–3 weeks  
**Dependency:** Phase 1 complete and stable.

**Goal:** Admin can update social media links, WhatsApp number and message, SkillUp promotion settings, and client logos — all without code deploys.

#### New backend routes
- `GET/PUT /api/admin/social` — manage WhatsApp URL + message, Instagram URL, LinkedIn URL.
- `GET/PUT /api/admin/promotions/:id` — manage SkillUp promotion.
- `GET/POST/PUT/DELETE /api/admin/clients` — manage client logo list.
- `GET /api/public/social` — public endpoint for frontend to fetch social links.
- `GET /api/public/promotions/active` — public endpoint for frontend to fetch promotion config.
- `GET /api/public/clients` — public endpoint for frontend to fetch client logos.

#### New frontend changes
- AdminPages: SocialMediaManager, PromotionManager, ClientLogoManager.
- Public pages refactored to fetch social/client/promotion data from API instead of hardcoded values.
- File upload for client logos (multipart/form-data → stored on server filesystem or object storage).

#### Risks
- File upload storage: Railway ephemeral filesystem loses files on deploy. Needs object storage (Cloudflare R2, AWS S3, or similar).
- Frontend refactoring of hardcoded URLs and config must not break existing behaviour.

---

### Phase 3 — Promotion and Enquiry Reporting

**Estimated effort:** 1–2 weeks  
**Dependency:** Phase 2 complete.

**Goal:** Optionally track SkillUp promotion impressions, clicks and dismissals. Enquiry status reports with date filters and CSV/Excel export.

#### New backend routes
- `POST /api/events/promotion` — anonymous event tracking (impression/click/dismiss).
- `GET /api/admin/reports/promotions` — aggregated promotion stats.
- `GET /api/admin/reports/enquiries` — enquiry counts by status and date range.
- `GET /api/admin/reports/enquiries/export.csv`.

**Note:** This phase tracks promotion performance only. No general website analytics, page views, or visitor tracking.

---

### Phase 4 — Advanced Administration

**Estimated effort:** 2–3 weeks  
**Dependency:** Phases 1–3 stable.

**Goal:** Admin activity logs UI, login history, database backup tools, security monitoring.

#### New backend routes
- `GET /api/admin/activity-logs` — paginated activity log.
- `GET /api/admin/activity-logs/login-history` — login attempt history with IPs.
- `POST /api/admin/database/backup` — trigger mysqldump and download.

**Multi-admin readiness:** Add `role` column to `admin_users` now (Phase 1) so future roles (viewer, editor) can be added without schema changes.

---

## 13. Existing Functionality Preservation Strategy

All existing public routes, components, and behaviours must be preserved throughout admin development.

| Feature | Preservation Strategy |
|---------|----------------------|
| Homepage hero + TextType animation | `Hero.jsx` unchanged. Admin route never imports `Hero.jsx`. |
| Scroll indicator | `Hero.jsx` unchanged. |
| SkillUp floating promotion | `SkillUpPromotion.jsx` initially unchanged. Phase 2: fetches config from API; falls back to hardcoded defaults if API unavailable. |
| Clients marquee | `ClientsMarquee.jsx` initially unchanged. Phase 2: fetches from API with static fallback. |
| Navbar + mobile drawer | Completely unchanged. Admin subtree has its own header. |
| Footer | Completely unchanged. Admin subtree has its own footer. |
| Contact form fields and validation | The form JSX and client-side validation are unchanged. The only change: add a `fetch` call alongside (not replacing) the existing `mailto:`. |
| Contact form `mailto:` path | Retained as fallback or primary — decision for project owner. |
| WhatsApp integration | Initially unchanged (hardcoded). Phase 2: fetched from API. |
| Instagram / LinkedIn | Initially unchanged (hardcoded). Phase 2: fetched from API. |
| Cookie consent | `CookieConsentContext.jsx` and banner/modal untouched. |
| Privacy Policy | `PrivacyPolicyPage.jsx` untouched. |
| React Router existing routes | `/`, `/about`, `/contact`, `/privacy-policy`, `*` unchanged. Only `/admin/*` added. |
| AOS animations | `App.jsx` AOS initialization untouched. Admin pages may choose not to use AOS. |
| SEO (page titles) | `ROUTE_TITLES` in `App.jsx` extended with admin routes (optional — admin pages may set their own titles). |
| Responsive layouts | Public pages untouched. Admin layout is separate and can have different breakpoints. |
| Vercel deployment | Frontend deploy unchanged. Backend deploys separately on Railway. |

**Static fallback principle:** Any public page feature that is refactored to fetch from the API in Phase 2 must have hardcoded static defaults so that if the API is unavailable, the public site still renders correctly.

---

## 14. Technical Risks and Dependencies

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Railway MySQL connection drops | Medium | Connection retry logic in Prisma client; `connection_limit` parameter |
| Email delivery fails (enquiry notification) | High | Catch email errors; store enquiry first; display clear admin dashboard indication |
| Contact form dual-path UX confusion | Medium | Clear success messaging; test both paths; offer retry on API failure |
| File upload storage (client logos) on Railway ephemeral FS | High | Use Cloudflare R2 or similar object storage from Phase 2 start |
| Admin session fixation attack | Medium | Regenerate session ID on login (express-session `regenerate()`) |
| Prisma migration mistakes in production | High | Always run `prisma migrate deploy` on a backup first; test on staging |
| CORS misconfiguration exposes API | High | Exact origin match; never use `origin: *` |
| `.env` file accidentally committed | Critical | Add `.env` to `.gitignore` immediately; use Railway env vars |
| Argon2 binary compilation fails on Railway | Low | Fallback to bcrypt; or use argon2-browser in pure-JS mode |
| Session store table not auto-created | Low | `express-mysql-session` creates table on first run; verify on deploy |

---

## 15. Testing Strategy

### Unit Tests
- Password hashing and verification functions.
- `validateConsentRecord` logic (already testable).
- Input validation helpers.
- Session validation logic.

### Integration Tests
- Full login/logout cycle.
- Contact form POST → database insert → email notification.
- Enquiry status update with activity log entry.
- Rate limiter triggers on 6th login attempt.

### End-to-End Tests (Phase 1 completion)
- Visitor submits contact form → enquiry appears in admin dashboard.
- Admin logs in → views enquiry → changes status → adds note → exports CSV.
- Admin logs out → protected routes redirect to login.
- Session cookie expires → next admin action redirects to login.

### Security Tests
- SQL injection attempt on all text inputs.
- XSS attempt in enquiry fields (verify stored safely, rendered escaped).
- CSRF: cross-origin state-changing request rejected.
- Login brute force: 6th attempt blocked for 15 minutes.
- Direct API access without session cookie returns 401.

### Regression Tests (after every change)
- Run existing Puppeteer suite (already built for SkillUp promo, marquee, cookie consent).
- Verify homepage loads, hero animates, contact form renders.
- Verify no console errors on public pages.

---

## 16. Questions Requiring Project-Owner Decisions

| # | Question | Decision needed |
|---|----------|----------------|
| 1 | Should the contact form continue to use `mailto:` as a fallback, or should the API replace it entirely in Phase 1? | Architecture decision |
| 2 | Which MySQL hosting is preferred: Railway, DigitalOcean, or other? | Hosting procurement |
| 3 | Which email sending method: Gmail SMTP with app password, SendGrid, or other? | Email provider configuration |
| 4 | Should the contact form UI show a "Chat on WhatsApp" option (WhatsApp URL is now live on the Contact page)? | Already implemented — confirm it stays |
| 5 | Is Cloudflare R2 (or AWS S3) acceptable for file storage (client logo uploads) in Phase 2? | Phase 2 prerequisite |
| 6 | Should the admin panel be accessible at `https://tricube...vercel.app/admin` or a separate subdomain such as `admin.tricubedigitalsolutions.com`? | Subdomain setup if separate |
| 7 | Will a separate backend domain be used for the API (e.g. `api.tricubedigitalsolutions.com`)? | DNS and CORS configuration |
| 8 | Is there an existing domain `tricubedigitalsolutions.com` with DNS control? | Phase 1 prerequisite |
| 9 | Should the initial Super Admin seed script be run locally or on Railway? | Deployment procedure |
| 10 | Is the backend code to be in the same Git repository or a separate `tricube-api` repository? | Repository strategy |

---

## 17. Final Recommendations

### Immediate next steps (requires approval)

1. **Approve this audit report** and confirm the architecture decisions in Section 16.
2. **Provision MySQL 8 on Railway** (or confirmed alternative).
3. **Create a separate backend repository** (`tricube-api`).
4. **Configure environment variables** on Railway (never in code).
5. **Build Phase 1 backend** in the new repository.
6. **Extend the contact form** to POST to the new API alongside the `mailto:` path.
7. **Add `/admin/*` route** to the existing frontend with lazy-loaded AdminApp.
8. **Seed the Super Admin account** using a one-time secure script.
9. **Test the full Phase 1 flow** before any public announcement.

### Architecture summary

| Concern | Decision |
|---------|----------|
| Frontend | Existing React/Vite on Vercel — no structural changes |
| Backend | New Express.js app on Railway |
| Database | MySQL 8 on Railway |
| ORM | Prisma 5 |
| Auth | Server-side sessions (HttpOnly cookie) |
| Password | Argon2id |
| Email | Nodemailer (SMTP or API) |
| File storage | Cloudflare R2 (Phase 2+) |
| Admin route | `/admin/*` lazy-loaded React subtree |
| Public routes | 100% unchanged |

### What is NOT being built

- ❌ Website visitor analytics.
- ❌ Page-view tracking.
- ❌ General traffic dashboards.
- ❌ Any tracking that requires cookie consent changes.
- ❌ Third-party CMS.
- ❌ Multi-tenant admin.
- ❌ Any change to existing public React components (until Phase 2 optional refactor).

---

**This document is Phase 0 only. No code has been written, no packages installed, no database created, no files modified.**

Awaiting explicit project-owner approval before Phase 1 implementation begins.
