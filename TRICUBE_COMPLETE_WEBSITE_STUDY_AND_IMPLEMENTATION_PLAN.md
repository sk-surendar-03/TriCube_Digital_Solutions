# TriCube Digital Solutions — Complete Website Study & Implementation Plan

> **Status:** READ-ONLY audit. No source files were modified during this study.  
> **Date:** 2 December 2026  
> **Auditor:** Claude Code (Sonnet 4.6)

---

## Table of Contents

1. [Existing Application Architecture](#1-existing-application-architecture)
2. [Current Page & Section Inventory](#2-current-page--section-inventory)
3. [Current Design Evaluation](#3-current-design-evaluation)
4. [Image & Visual Placement Recommendations](#4-image--visual-placement-recommendations)
5. [Responsive Design Audit](#5-responsive-design-audit)
6. [Missing Features & Improvement Opportunities](#6-missing-features--improvement-opportunities)
7. [Prioritised Implementation Roadmap](#7-prioritised-implementation-roadmap)
8. [Files Likely to Require Modification](#8-files-likely-to-require-modification)
9. [Testing Checklist](#9-testing-checklist)
10. [Risks & Recommendations](#10-risks--recommendations)

---

## 1. Existing Application Architecture

### Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React | 18.x |
| Bundler | Vite | 5.x |
| Routing | React Router | v7 |
| Animation (scroll) | AOS (Animate On Scroll) | Latest |
| Styling | Inline styles + global.css | — |
| Package manager | npm | — |
| Deployment target | Static hosting | — |

### Project Structure

```
tricube_landing_page/
├── index.html                        # Vite entry, Google Fonts preconnect
├── package.json
├── vite.config.js
├── public/
│   └── assets/
│       ├── hero-video.mp4            # Hero background video
│       ├── hero-poster.jpg           # Video fallback poster
│       ├── logo.png                  # Full wordmark logo
│       ├── tricube-emblem.png        # Icon-only emblem
│       ├── tricube-emblem-teal.png   # Teal variant of emblem
│       ├── tricube-emblem-white.png  # White variant of emblem
│       └── clients/
│           ├── hawklyn-tech.png
│           ├── skillup.png
│           ├── jas-3d-printing.png   (modified — transparent version)
│           └── jas-3d-printing-original.png (untracked)
├── src/
│   ├── App.jsx                       # Root: routes, AOS init, title sync
│   ├── main.jsx                      # React DOM entry
│   ├── styles/
│   │   └── global.css                # Resets, utility classes, media queries
│   ├── context/
│   │   └── CookieConsentContext.jsx  # Cookie consent state + localStorage
│   ├── data/
│   │   ├── services.js               # 7 services + keyword search helper
│   │   ├── industries.js             # 6 industries
│   │   ├── stats.js                  # 5 impact statistics
│   │   └── about.js                  # Team, values, timeline — BUG: placeholder email
│   ├── components/
│   │   ├── common/
│   │   │   └── ScrollToTop.jsx       # Scrolls to top on route change
│   │   ├── layout/
│   │   │   ├── Navbar.jsx            # Sticky nav with PillNav + mobile drawer
│   │   │   └── Footer.jsx            # 4-column footer + cookie/privacy links
│   │   └── ui/
│   │       ├── CookieConsentBanner.jsx
│   │       └── CookieSettingsModal.jsx
│   ├── pages/
│   │   ├── HomePage.jsx              # Assembles all home sections
│   │   ├── AboutPage.jsx             # About page
│   │   ├── ContactPage.jsx           # Contact form (mailto)
│   │   └── PrivacyPolicyPage.jsx     # Privacy policy (newly created)
│   └── sections/
│       ├── Hero.jsx                  # Full-screen video hero
│       ├── ImpactStats.jsx           # Animated counter stats bar
│       ├── ServicesPractice.jsx      # 7-service tab/accordion
│       ├── CoreExpertise.jsx         # 2-column expertise breakdown
│       ├── Industries.jsx            # 6-industry grid cards
│       ├── Approach.jsx              # 4-step methodology
│       ├── AboutWhyUs.jsx            # Differentiators / strengths
│       ├── ClientsMarquee.jsx        # Client logo strip (currently static)
│       └── ContactCTA.jsx            # Bottom call-to-action band
```

### Routing

| Path | Component | Title |
|---|---|---|
| `/` | `HomePage` | TriCube Digital Solutions \| Software Development & IT Training |
| `/about` | `AboutPage` | About Us \| TriCube Digital Solutions |
| `/contact` | `ContactPage` | Contact Us \| TriCube Digital Solutions |
| `/privacy-policy` | `PrivacyPolicyPage` | Privacy Policy \| TriCube Digital Solutions |

### State Management

- **Cookie Consent:** `CookieConsentContext` (React Context + `localStorage`)  
- **No global store** (Redux/Zustand/etc.) — all section state is local  
- **AOS** initialized in `App.jsx` with `prefers-reduced-motion` guard  

### Key Architectural Patterns

- **Styling approach:** 100% inline `style={{}}` props with occasional CSS class hooks in `global.css`. No CSS modules, no Tailwind, no styled-components.
- **Data separation:** All content data lives in `src/data/` files (not hardcoded in JSX), enabling easy content updates.
- **Animation:** AOS library for scroll-triggered fade/slide; custom `requestAnimationFrame` CountUp for stat numbers; CSS `@keyframes` for marquee and background drift.
- **Font loading:** Google Fonts (`Fraunces` + `Plus Jakarta Sans`) via `<link>` preconnect in `index.html`.
- **Contact form:** `mailto:` protocol — no backend, no form-submission service.

---

## 2. Current Page & Section Inventory

### 2.1 HomePage (`/`)

Sections render in this order:

#### Hero (`src/sections/Hero.jsx`)
- Full-viewport video background (`hero-video.mp4`) with poster fallback
- `prefers-reduced-motion`: shows static poster instead of video
- Headline: **"Engineering Digital Excellence for Forward-Thinking Enterprises"**
- Sub-copy about Salem HQ, proven delivery, enterprise-grade services
- Two CTAs: **"Explore Our Services"** (anchor `#services`) · **"Get In Touch"** (`/contact`)
- Scroll-down chevron indicator

#### ImpactStats (`src/sections/ImpactStats.jsx`)
- 5 animated counters (trigger on first scroll-into-view via IntersectionObserver):
  1. 500+ Students Trained
  2. Salem, Tamil Nadu (HQ location — no counter, text stat)
  3. 1 Country Active
  4. 20+ Courses Offered
  5. 6+ Enterprise Clients
- Displays as a horizontal rule-separated bar on desktop, responsive grid on mobile

#### ServicesPractice (`src/sections/ServicesPractice.jsx`)
- 7 service areas from `src/data/services.js`:
  1. Cloud & Infrastructure
  2. Data & Artificial Intelligence
  3. Application Engineering
  4. Cybersecurity
  5. Enterprise Platforms
  6. Managed Services
  7. Training & Education
- Each service has: `title`, `tagline`, `description`, `capabilities[]`, `icon` (SVG path data), `color` accent
- Rendered as tab strip (desktop) / accordion (mobile)
- Keyword search helper `findServiceIndexByQuery()` available but not wired to UI

#### CoreExpertise (`src/sections/CoreExpertise.jsx`)
- 2-column split: technology stack list on left, methodology/process on right
- Highlights enterprise tech (AWS, Azure, Kubernetes, React, Python, etc.)
- CSS class `.coregrid`, `.core-a`, `.core-b` for responsive collapse

#### Industries (`src/sections/Industries.jsx`)
- 6 industry cards from `src/data/industries.js`:
  1. Financial Services
  2. Retail & E-commerce
  3. Healthcare
  4. Education & Training
  5. Manufacturing
  6. Professional Services
- Each card: icon (SVG), title, brief description, top-border teal hover effect (`.ind` class)

#### Approach (`src/sections/Approach.jsx`)
- 4-step numbered methodology: Discover → Design → Deliver → Optimise
- Step connector lines (`.stepline`) collapse on mobile (`< 900px`)
- CSS grid: 4-col desktop → 2-col tablet → 1-col mobile

#### AboutWhyUs (`src/sections/AboutWhyUs.jsx`)
- 6 differentiator cards (`.strengths` grid): speed, quality, transparency, support, scalability, expertise
- CTA linking to `/about`

#### ClientsMarquee (`src/sections/ClientsMarquee.jsx`)
- **Known issue:** CSS classes `.marquee` / `.mtrack` defined in `global.css` with 48s `marq` animation, but the section renders as a **static flex grid** — the classes are not applied to the JSX elements
- 3 clients with logos: Hawklyn Tech, SkillUp, JAS 3D Printing
- Each has an external website link

#### ContactCTA (`src/sections/ContactCTA.jsx`)
- Full-width navy band: "Ready to Transform Your Business?"
- Two CTAs: **"Start a Conversation"** (`/contact`) · **"Our Services"** (anchor `#services`)

---

### 2.2 AboutPage (`/about`)
- Hero band with page title
- Company story / mission section
- Team section — data sourced from `src/data/about.js`
- Values / culture section
- **BUG (line ~140 in `about.js`):** `email: 'mailto:[EMAIL ADDRESS]'` — placeholder never replaced with real email

### 2.3 ContactPage (`/contact`)
- Headline + subtext
- 7-field form: Name, Company, Email, Phone, Service Interest (select), Message, Budget range (select)
- Validation: required fields, email format check
- Submit action: opens `mailto:contact@tricubedigitalsolutions.com` with pre-filled subject/body
- Clipboard fallback: copies mailto string if browser blocks mailto
- WhatsApp button: `OFFICIAL_WHATSAPP_NUMBER = ''` — **unconfigured, button hidden when empty**
- Office location card (Salem, Tamil Nadu)
- Three contact info cards: email, phone (placeholder), location

### 2.4 PrivacyPolicyPage (`/privacy-policy`)
- 11-section legal document
- Accurate: "This site currently sets no cookies"
- Amber `⚠` callout boxes for items needing legal/business confirmation before launch
- "Open Cookie Settings" button wired to `reopenSettings()` context function
- Last updated: 2 December 2025 (hardcoded constant)

---

### 2.5 Layout Components

#### Navbar (`src/components/layout/Navbar.jsx`)
- Sticky top, navy background
- Top utility bar: location pill + phone/email contact info
- Main nav: logo · PillNav links (Home, About, Services, Industries, Approach, Contact) · "Get a Quote" CTA button
- Mobile (≤ 900px): hamburger toggle → slide-down drawer with body scroll-lock
- Hash-scroll links work correctly from non-home routes (prepend `/`)

#### Footer (`src/components/layout/Footer.jsx`)
- 4-column layout: Brand+location · Services · Industries · Company links
- Copyright bar: year (dynamic) · Privacy Policy link · Cookie Settings button
- All footer links use `getNavHref()` to prepend `/` from non-home routes
- **Note:** Footer Industries list includes 2 extra items (Energy & Utilities, Public Sector) not present in `src/data/industries.js` — minor inconsistency

---

## 3. Current Design Evaluation

### 3.1 Brand Tokens

| Token | Value | Usage |
|---|---|---|
| Navy | `#14264F` | Primary backgrounds, headings, nav, footer |
| Teal | `#1F7A6E` | CTAs, accents, hover states, borders |
| Amber | `#C98A1B` | Highlight/accent (used sparingly) |
| Off-white | `#F7FAFC` | Card backgrounds |
| Light grey | `#E2E8F0` | Dividers, borders |
| Body text | `#2D3748` / `#4A5568` | Paragraph copy |
| Muted text | `#718096` / `#A0ADC0` | Secondary labels |

### 3.2 Typography

| Role | Font | Weight | Usage |
|---|---|---|---|
| Display | Fraunces (serif) | 600 | H1–H2, hero headline, section titles, logo |
| Body | Plus Jakarta Sans | 400–700 | All body copy, nav, buttons, labels |

Both fonts load from Google Fonts via `index.html` `<link>` preconnect. No local font files.

### 3.3 Design Strengths

- **Consistent brand voice:** Navy + teal + Fraunces creates a distinctive, professional enterprise feel
- **Layered typography scale:** `clamp()` used widely for fluid scaling — no abrupt jumps
- **Micro-interactions:** Hover states on nearly every interactive element, smooth transitions
- **Accessibility base:** `aria-label`, `role="dialog"`, `aria-modal`, focus management on cookie UI
- **Motion safety:** `prefers-reduced-motion` honoured in AOS, hero video, CSS animations, CountUp
- **Data-driven content:** Services, industries, stats all in separate data files — easy to update

### 3.4 Design Weaknesses

| Issue | Severity | Location |
|---|---|---|
| Cookie consent emoji (🍪) in business banner | Low | `CookieConsentBanner.jsx` line 61 |
| Footer Industries list has 8 items; data file has 6 — 2 phantom entries | Medium | `Footer.jsx` lines 111–118 |
| ClientsMarquee is static (marquee CSS classes not applied) | Medium | `ClientsMarquee.jsx` |
| No 404 / catch-all route defined | High | `App.jsx` |
| No `<meta name="description">` or Open Graph tags | Medium | `index.html` |
| WhatsApp number unconfigured — button hidden | Medium | `ContactPage.jsx` |
| `about.js` email placeholder `[EMAIL ADDRESS]` never replaced | Critical | `src/data/about.js` |
| Privacy Policy date hardcoded as "2 December 2025" (past date) | Low | `PrivacyPolicyPage.jsx` |

---

## 4. Image & Visual Placement Recommendations

### 4.1 Available Assets

| File | Dimensions (approx) | Current Use |
|---|---|---|
| `hero-video.mp4` | 16:9 | Hero full-screen background |
| `hero-poster.jpg` | 16:9 | Hero video fallback / `prefers-reduced-motion` |
| `logo.png` | Horizontal wordmark | Not currently used in Navbar (uses text) |
| `tricube-emblem.png` | Square icon | Navbar logo, Footer logo |
| `tricube-emblem-teal.png` | Square icon | Available, unused |
| `tricube-emblem-white.png` | Square icon | Available, unused |
| `clients/hawklyn-tech.png` | Rectangular | ClientsMarquee |
| `clients/skillup.png` | Rectangular | ClientsMarquee |
| `clients/jas-3d-printing.png` | Rectangular (transparent) | ClientsMarquee |

### 4.2 Recommended Image Usage Improvements

**A. Navbar — Use `logo.png` wordmark**  
Currently the Navbar renders the logo as text (`TRICUBE` + small text span). The `logo.png` wordmark (full horizontal) would look more polished and consistent with brand assets. Replace the text span with an `<img>` for the desktop nav.

**B. Hero — Add `loading="eager"` and `fetchpriority="high"` to poster**  
The hero poster is the Largest Contentful Paint (LCP) element. Explicit priority attributes will improve Core Web Vitals.

**C. ClientsMarquee — Restore scrolling marquee**  
The CSS animation infrastructure exists (`.marquee` / `.mtrack` classes in global.css) but the JSX is rendering a plain flex grid. Apply the CSS classes to the wrapper and duplicate the client array for a seamless loop. See Section 6 for implementation detail.

**D. About Page — Add team member photos**  
`src/data/about.js` has team member entries. If photos are available, `public/assets/team/` would be the appropriate location. Currently the page renders without photos.

**E. Services Section — Consider service icons as SVG components**  
Services already store SVG `path` data in `src/data/services.js`. They render inline. This is fine — no asset change needed.

**F. `tricube-emblem-white.png` — Use in hero overlay**  
The white emblem variant could reinforce branding inside the dark hero section (top-left watermark or bottom-right subtle placement).

**G. `tricube-emblem-teal.png` — Favicon / OG image**  
Could be used as a `favicon.ico` source or in Open Graph `og:image`. Currently no favicon is defined in `index.html`.

### 4.3 Sections That Need Visual Content

| Section | Current State | Recommendation |
|---|---|---|
| AboutPage — Company story | Text only | Add 1–2 office/team photos |
| AboutPage — Team | Text cards | Add headshots (100×100px circles) |
| Industries section | Icon + text | Could add representative industry imagery |
| ContactPage | Form + info cards | Office photo or map embed would add trust |

---

## 5. Responsive Design Audit

### 5.1 Breakpoints Defined

| Breakpoint | Value | Elements Affected |
|---|---|---|
| Mobile nav | ≤ 900px | Nav hides; hamburger shows; utility bar simplifies |
| Steps grid | ≤ 900px → ≤ 560px | 4-col → 2-col → 1-col |
| Core expertise | ≤ 900px | 2-col → 1-col stacked |
| Strengths grid | ≤ 900px → ≤ 560px | 3-col → 2-col → 1-col |
| Industries | ≤ 900px | 2-col → 1-col |
| Stats tablet | 561px–900px | 3+2 spanning layout |
| Stats mobile | ≤ 560px | 2+2+1 centered |
| Contact form | ≤ 767px | 2-col → 1-col |
| Utility bar | ≤ 768px | Location pill hidden |
| Utility bar | ≤ 480px | Font shrinks; gap tightens |
| Utility bar | ≤ 360px | Nav links hidden; centre-aligned |

### 5.2 Responsive Issues Identified

| Issue | Breakpoint | Severity |
|---|---|---|
| Cookie consent banner may overlap page content on small phones (safe-area inset logic is correct but not tested on notched devices) | ≤ 390px | Low |
| Cookie settings modal `width: min(560px, calc(100vw - 32px))` — correct, but modal title may truncate on 320px devices | ≤ 320px | Low |
| Footer 4-column wrap: at ~700px columns collapse but gap between columns may feel uneven | 600–900px | Low |
| ContactPage form has no max-width cap — on very wide screens (>1600px) form fields stretch uncomfortably | > 1400px | Low |
| `ClientsMarquee` static flex grid: at 375px logos may feel cramped | ≤ 400px | Medium (if marquee restored) |

### 5.3 Mobile Navigation

- Hamburger (`mobile-menu-toggle`) shows at ≤ 900px
- Drawer slides down with body scroll-lock applied
- Close on: X button, outside tap, Escape key
- Drawer links include all primary navigation items

### 5.4 Touch & Interaction

- All interactive elements appear to have adequate tap targets (most `≥ 40px` via padding)
- `touch-action: pan-y` on marquee container prevents accidental horizontal swipe
- No `hover`-only content (hover states are purely visual enhancements)

---

## 6. Missing Features & Improvement Opportunities

### Priority 1 — Critical Bugs

| # | Issue | File | Action |
|---|---|---|---|
| 1 | `about.js` email placeholder `mailto:[EMAIL ADDRESS]` never replaced | `src/data/about.js:~140` | Replace with real email |
| 2 | No 404 catch-all route — any unknown URL renders blank | `src/App.jsx` | Add `<Route path="*" element={<NotFoundPage />} />` |

### Priority 2 — Broken Features

| # | Issue | File | Action |
|---|---|---|---|
| 3 | ClientsMarquee is static — CSS animation classes not applied to JSX | `src/sections/ClientsMarquee.jsx` | Apply `.marquee` / `.mtrack` classes; duplicate array for seamless loop |
| 4 | WhatsApp button not shown — `OFFICIAL_WHATSAPP_NUMBER` is empty string | `src/pages/ContactPage.jsx` | Configure number or remove the dead conditional |

### Priority 3 — SEO & Discoverability

| # | Issue | File | Action |
|---|---|---|---|
| 5 | No `<meta name="description">` | `index.html` | Add per-page or global meta description |
| 6 | No Open Graph / Twitter Card tags | `index.html` | Add `og:title`, `og:description`, `og:image`, `og:url` |
| 7 | No favicon | `index.html` | Add `<link rel="icon">` pointing to emblem |
| 8 | No `sitemap.xml` | `public/` | Generate and reference in `robots.txt` |
| 9 | No `robots.txt` | `public/` | Add with `Sitemap:` directive |

### Priority 4 — Content & Legal

| # | Issue | File | Action |
|---|---|---|---|
| 10 | Footer Industries list has 2 extra phantom items vs. data file | `Footer.jsx` | Align footer list with `src/data/industries.js` |
| 11 | Privacy Policy date hardcoded as past date | `PrivacyPolicyPage.jsx` | Update to match actual publication date |
| 12 | Privacy Policy ⚠ callouts need legal/business answers before launch | `PrivacyPolicyPage.jsx` | Complete each `<Note>` section |
| 13 | Contact phone number is placeholder in some sections | `ContactPage.jsx`, `Navbar.jsx` | Confirm and add real phone number |

### Priority 5 — UX Enhancements

| # | Issue | Recommendation |
|---|---|---|
| 14 | Services tab strip has no keyboard arrow-key navigation | Add `ArrowLeft`/`ArrowRight` key handling on tab buttons |
| 15 | `findServiceIndexByQuery()` exists in services data but is not wired to any UI | Add a search input to ServicesSection or remove the unused helper |
| 16 | No success/error state feedback on contact form submit | Add a toast or inline confirmation message after mailto opens |
| 17 | No `loading="lazy"` on client logo images | Add `loading="lazy"` to offscreen images |
| 18 | Hero video lacks `title` attribute on `<video>` for screen readers | Add descriptive `title` attribute |
| 19 | Footer link underlines only appear on hover — Privacy Policy / Cookie Settings could benefit from always-visible underline | Minor visual polish |

### Priority 6 — Performance

| # | Issue | Recommendation |
|---|---|---|
| 20 | `hero-video.mp4` size unknown — large videos significantly hurt LCP | Compress/convert to WebM + keep MP4 fallback; set `preload="none"` or `"metadata"` |
| 21 | Google Fonts loads 2 font families — subset to only used character ranges | Add `&text=` subset parameter or self-host |
| 22 | No code splitting — single JS bundle | Vite `lazy()` / `React.lazy()` for route-level splits |
| 23 | AOS library loaded unconditionally — not needed for `prefers-reduced-motion` users | The existing guard disables effects but still loads the library; lazy-import if `!prefersReducedMotion` |

---

## 7. Prioritised Implementation Roadmap

### Phase 1 — Critical Fixes (do before any other work)

1. **Fix `about.js` email placeholder** — replace `mailto:[EMAIL ADDRESS]` with real address
2. **Add 404 page** — create `src/pages/NotFoundPage.jsx` and add catch-all route in `App.jsx`
3. **Configure or remove WhatsApp button** — set real number or remove dead conditional

### Phase 2 — SEO Foundation

4. Add `<meta name="description">` to `index.html` (global) and per-route via `document.title` pattern already in place
5. Add Open Graph tags (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`)
6. Create favicon: use `tricube-emblem-teal.png` as source → export `favicon.ico` / `favicon.svg`
7. Add `public/robots.txt` and `public/sitemap.xml`

### Phase 3 — Feature Restoration

8. **Restore ClientsMarquee animation** — apply `.marquee` wrapper and `.mtrack` inner div with duplicated client array
9. **Align footer Industries list** with `src/data/industries.js` (remove Energy & Utilities, Public Sector)
10. **Add keyboard arrow navigation** to Services tab strip

### Phase 4 — Content & Legal

11. Update Privacy Policy last-updated date
12. Complete Privacy Policy ⚠ callout sections with real business/legal answers
13. Confirm and add real phone number throughout
14. Update `stats.js` data with current/accurate figures before launch

### Phase 5 — Performance & Polish

15. Compress hero video; add WebM variant; set appropriate `preload` attribute
16. Add `loading="lazy"` to client logo images and any offscreen images
17. Add `fetchpriority="high"` to hero poster `<img>` / video element
18. Add success state to contact form (toast or inline message)
19. Add `logo.png` wordmark to Navbar for desktop (optional brand polish)
20. Consider route-level code splitting with `React.lazy()`

---

## 8. Files Likely to Require Modification

### Phase 1

| File | Change |
|---|---|
| `src/data/about.js` | Replace email placeholder |
| `src/pages/NotFoundPage.jsx` | CREATE new file |
| `src/App.jsx` | Add 404 catch-all route; import NotFoundPage |
| `src/pages/ContactPage.jsx` | Configure/remove WhatsApp number |

### Phase 2

| File | Change |
|---|---|
| `index.html` | Add meta description, OG tags, favicon link |
| `public/favicon.ico` | CREATE (export from emblem PNG) |
| `public/robots.txt` | CREATE |
| `public/sitemap.xml` | CREATE |

### Phase 3

| File | Change |
|---|---|
| `src/sections/ClientsMarquee.jsx` | Restore marquee classes, duplicate client array |
| `src/components/layout/Footer.jsx` | Remove 2 phantom industry links |
| `src/sections/ServicesPractice.jsx` | Add arrow-key tab navigation |

### Phase 4

| File | Change |
|---|---|
| `src/pages/PrivacyPolicyPage.jsx` | Update date; complete Note sections |
| `src/components/layout/Navbar.jsx` | Add real phone number |
| `src/data/stats.js` | Update stats with current figures |

### Phase 5

| File | Change |
|---|---|
| `public/assets/hero-video.mp4` | Replace with compressed version |
| `public/assets/hero-video.webm` | CREATE (WebM variant) |
| `src/sections/Hero.jsx` | Add `<source>` for WebM; `fetchpriority` on poster |
| `src/sections/ClientsMarquee.jsx` | Add `loading="lazy"` to client `<img>` tags |
| `src/pages/ContactPage.jsx` | Add form success/error state |
| `src/App.jsx` | Add `React.lazy()` route splits |

---

## 9. Testing Checklist

### Functional Testing

- [ ] All 4 routes load without blank screen: `/`, `/about`, `/contact`, `/privacy-policy`
- [ ] Invalid URL (e.g. `/xyz`) shows 404 page (after Phase 1 fix)
- [ ] Services section: all 7 tabs clickable and show correct content
- [ ] Services section: tab strip keyboard-navigable with arrow keys (after Phase 3 fix)
- [ ] Industries section: all 6 cards render correctly
- [ ] Contact form validation: required fields show error on empty submit
- [ ] Contact form: valid submission opens mailto correctly
- [ ] Contact form: clipboard fallback works when mailto is blocked
- [ ] Navbar hash links from non-home routes scroll to correct section (e.g. `/about` → `/#services` works)
- [ ] Mobile nav drawer opens/closes correctly
- [ ] Mobile nav body scroll-lock prevents background scroll
- [ ] Footer Privacy Policy link navigates to `/privacy-policy`
- [ ] Footer Cookie Settings button opens consent modal
- [ ] Cookie consent banner appears on first visit (clear localStorage first)
- [ ] Cookie consent banner does not appear after choosing Accept All / Reject Optional
- [ ] Cookie settings modal focus trap: Tab/Shift+Tab stay within modal
- [ ] Cookie settings modal closes on Escape key; focus returns to trigger element
- [ ] "Open Cookie Settings" button in Privacy Policy page opens modal
- [ ] ClientsMarquee animates continuously on desktop (after Phase 3 fix)
- [ ] ClientsMarquee pauses on hover (after Phase 3 fix)
- [ ] Impact stats counters animate on scroll into view
- [ ] Impact stats counters do not animate twice (IntersectionObserver `once: true`)

### Responsive Testing

- [ ] 375px (iPhone SE): hero, nav drawer, all sections single-column
- [ ] 414px (iPhone 14 Pro): same as above
- [ ] 768px (iPad portrait): 2-col where expected; nav switches to hamburger
- [ ] 1024px (iPad landscape / small laptop): desktop nav visible
- [ ] 1440px (standard desktop): full layout, 4-col footer
- [ ] 1920px (wide desktop): no content stretches uncomfortably

### Accessibility Testing

- [ ] All images have `alt` attributes
- [ ] Cookie consent banner has `role="dialog"` and `aria-label`
- [ ] Cookie settings modal has `role="dialog"`, `aria-modal`, `aria-labelledby`
- [ ] Toggle buttons have `role="switch"` and `aria-checked`
- [ ] Focus is visible on all interactive elements
- [ ] Screen reader announces cookie banner on appearance
- [ ] `prefers-reduced-motion: reduce` disables hero video, AOS, marquee, stat counters
- [ ] Tab order is logical on all pages
- [ ] No colour contrast failures on body text (WCAG AA)

### Performance Testing

- [ ] Lighthouse Performance score ≥ 80 on mobile
- [ ] LCP < 2.5s (hero poster / video)
- [ ] No render-blocking resources beyond fonts
- [ ] Hero video does not autoplay for `prefers-reduced-motion` users
- [ ] Client logo images load lazily (after Phase 5 fix)

### Cross-Browser Testing

- [ ] Chrome 120+ (Windows/Mac)
- [ ] Safari 17+ (Mac/iOS)
- [ ] Firefox 120+ (Windows/Mac)
- [ ] Edge 120+ (Windows)
- [ ] Safari iOS 16+ (iPhone)
- [ ] Chrome Android (Pixel/Samsung)

### SEO Testing (after Phase 2)

- [ ] `<title>` changes on route navigation
- [ ] `<meta name="description">` present and unique per page
- [ ] `og:image` resolves to valid URL
- [ ] `robots.txt` returns 200 and allows crawl
- [ ] `sitemap.xml` lists all public routes

---

## 10. Risks & Recommendations

### Risk 1 — Email Placeholder in Production (CRITICAL)

**Issue:** `src/data/about.js` contains `mailto:[EMAIL ADDRESS]`. If this reaches production, clicking team member contact links will open a broken mailto.  
**Recommendation:** Treat as a launch blocker. Replace before any deployment.

### Risk 2 — No 404 Route (HIGH)

**Issue:** Any URL not in the route list (e.g., from a mistyped link, old bookmark, or external reference) renders a blank white page with no navigation — the user is stranded.  
**Recommendation:** Create a minimal `NotFoundPage` and add `<Route path="*">` immediately.

### Risk 3 — Contact Form Has No Backend (MEDIUM)

**Issue:** The contact form uses `mailto:` protocol. This relies on the visitor having a local mail client configured. Many users (especially on corporate devices) have no default mail client, so the form effectively does nothing for them.  
**Recommendation:** Before launch, evaluate a form-submission service (Formspree, EmailJS, or a lightweight serverless function). The clipboard fallback mitigates this partially but is not a substitute.

### Risk 4 — Privacy Policy Callouts Unresolved (MEDIUM)

**Issue:** The Privacy Policy contains 5 `⚠` amber callout boxes flagging content requiring legal/business confirmation (entity name, contact data handling, hosting provider, GDPR obligations, retention periods). These are placeholder gaps, not answers.  
**Recommendation:** Resolve each callout with a legal adviser or responsible stakeholder before the site goes live. Publishing an incomplete privacy policy creates compliance and trust risk.

### Risk 5 — Hero Video Performance (MEDIUM)

**Issue:** `hero-video.mp4` size is unverified. Large video files significantly harm LCP and mobile data usage, and can cause Lighthouse Performance scores below 50 on mobile.  
**Recommendation:** Measure the file size. If > 5 MB, re-encode with `ffmpeg -crf 28 -preset slow` or use Handbrake. Add a WebM variant (`<source type="video/webm">`). Set `preload="none"` on the `<video>` element.

### Risk 6 — Google Fonts Dependency (LOW)

**Issue:** The site fully depends on Google Fonts CDN for both typefaces. If the CDN is blocked (corporate firewalls, China, some privacy-focused browsers), the site falls back to Georgia + Arial, changing the visual character significantly.  
**Recommendation:** Self-host fonts using `fontsource` npm packages (`@fontsource/fraunces`, `@fontsource/plus-jakarta-sans`) to eliminate the CDN dependency. This also removes the Google IP-logging concern noted in the Privacy Policy.

### Risk 7 — No Analytics (INFORMATIONAL)

**Issue:** There is currently no analytics or error monitoring on the site. After launch there will be no visibility into traffic, user behaviour, or JavaScript errors in production.  
**Recommendation:** When ready to add analytics, the cookie consent system is already wired to support it — `choices.analytics` is persisted in localStorage. Any analytics script should check `choices.analytics === true` before initialising. Consider privacy-respecting options (Plausible, Fathom) which may not require cookie consent at all.

### Risk 8 — Stats Data Accuracy (LOW)

**Issue:** `src/data/stats.js` shows 500+ students, 1 country, 20+ courses, 6+ clients. These may become outdated quickly as the company grows.  
**Recommendation:** Establish a process (even a calendar reminder) to review and update these figures quarterly. Consider whether "1 Country" is accurate if any international clients exist.

---

## Appendix A — Data File Schemas

### `src/data/services.js`
```js
{
  title: string,
  tagline: string,
  description: string,
  capabilities: string[],
  icon: string,     // SVG path `d` attribute
  color: string,    // hex accent for active state
}
```
Plus exported `findServiceIndexByQuery(query: string): number` — keyword search returning best-match index.

### `src/data/industries.js`
```js
{
  title: string,
  description: string,
  icon: string,     // SVG path `d`
}
```

### `src/data/stats.js`
```js
{
  value: number,
  suffix: string,   // e.g. '+'
  label: string,
  prefix?: string,  // e.g. '' or location text
  isText?: boolean, // if true, renders as text stat, not counter
}
```

### Cookie Consent localStorage Schema
```js
{
  version: '1',
  timestamp: number,  // Date.now() at save
  choices: {
    essential: true,  // always true
    analytics: boolean,
    marketing: boolean,
  }
}
```
Key: `tricube_cookie_consent`. Expires 365 days from save.

---

*This document was produced as a read-only audit. No application source files were modified during its preparation. All recommendations require explicit approval before implementation.*
