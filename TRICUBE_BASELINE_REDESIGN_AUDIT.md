# TriCube Digital Solutions — Baseline Redesign Audit
## Phase 1: Existing Website & Baseline Template Study

> **Status:** Read-only audit complete. No files modified.
> **Date:** 5 December 2026
> **Auditor:** Claude Code (Sonnet 4.6)

---

## 1. Existing Website Architecture

### Technology Stack

| Component | Detail |
|---|---|
| Framework | React 18.3.1 |
| Build tool | Vite 5.4.11 |
| Router | React Router DOM v7.18.5 |
| Animation | AOS (Animate on Scroll) 2.3.4 |
| Fonts | Google Fonts — Fraunces (display serif) + Plus Jakarta Sans (body/UI) |
| Styling | 100% inline `style={{}}` props + `src/styles/global.css` for class-based utilities |
| Deployment config | `vercel.json` with catch-all SPA rewrite |

### Project Root Structure

```
tricube_landing_page/
├── index.html                  SPA bootstrap (Vite entry)
├── package.json
├── vercel.json                 SPA routing (all paths → index.html)
├── src/
│   ├── App.jsx                 Route definitions, AOS init, CookieConsent provider
│   ├── main.jsx                ReactDOM.createRoot entry
│   ├── styles/global.css       Utility classes, media breakpoints, animations
│   ├── data/
│   │   ├── about.js            All About page content (hero, sections, CTA)
│   │   ├── services.js         7 service items with titles, descriptions, points
│   │   ├── stats.js            5 stat items (500+ students, 20+ courses, etc.)
│   │   └── industries.js       6 industry items
│   ├── pages/
│   │   ├── HomePage.jsx        Assembles all homepage sections
│   │   ├── AboutPage.jsx       Full About page (8 sections)
│   │   ├── ContactPage.jsx     Contact form page (validation, submission)
│   │   ├── PrivacyPolicyPage.jsx
│   │   └── NotFoundPage.jsx    Branded 404
│   ├── sections/               Homepage section components
│   │   ├── Hero.jsx            Video/poster hero with search card
│   │   ├── ImpactStats.jsx     5-column stat strip with CountUp
│   │   ├── ServicesPractice.jsx Interactive 7-tab service selector
│   │   ├── Industries.jsx      6-card industry grid
│   │   ├── Approach.jsx        4-step process
│   │   ├── CoreExpertise.jsx   2-column Software Dev + IT Training
│   │   ├── AboutWhyUs.jsx      Why TriCube + 4 strengths
│   │   ├── ClientsMarquee.jsx  3 real client logos (static display)
│   │   └── ContactCTA.jsx      Teal CTA band → /contact
│   ├── components/
│   │   ├── layout/
│   │   │   ├── Navbar.jsx      Utility bar + header + PillNav + mobile drawer
│   │   │   └── Footer.jsx      4-column footer + copyright + privacy + cookie settings
│   │   ├── ui/
│   │   │   ├── PillNav.jsx     Animated pill navigation component
│   │   │   ├── PillNav.css     PillNav-specific styles
│   │   │   ├── CountUp.jsx     Animated number counter
│   │   │   ├── CookieConsentBanner.jsx
│   │   │   └── CookieSettingsModal.jsx
│   │   └── common/
│   │       └── ScrollToTop.jsx Scroll-to-top on route change
│   └── context/
│       └── CookieConsentContext.jsx  GDPR consent state (localStorage)
└── public/
    ├── assets/
    │   ├── logo.png                  Full logo (Navbar, favicon)
    │   ├── tricube-emblem.png        Emblem only (Footer, mobile drawer)
    │   ├── hero-video.mp4            Homepage hero background video
    │   ├── hero-poster.jpg           Video fallback poster
    │   ├── about-hero.png            About page hero background
    │   ├── contact-hero.png          Contact page hero background
    │   └── clients/
    │       ├── hawklyn-tech-transparent.png
    │       ├── skillup.png
    │       └── jas-3d-printing.png
    └── favicon.png
```

---

## 2. Existing Pages & Functionality Inventory

### Routes

| Path | Component | Title |
|---|---|---|
| `/` | `HomePage` | TriCube Digital Solutions \| Software Development & IT Training |
| `/about` | `AboutPage` | About Us \| TriCube Digital Solutions |
| `/contact` | `ContactPage` | Contact Us \| TriCube Digital Solutions |
| `/privacy-policy` | `PrivacyPolicyPage` | Privacy Policy \| TriCube Digital Solutions |
| `*` | `NotFoundPage` | _(default title)_ |

### Homepage Sections (render order)

| # | Section | id | Key features |
|---|---|---|---|
| 1 | Hero | `#top` | Full-bleed video/poster BG, overlay, search card, quick-jump tags |
| 2 | ImpactStats | — | 5-col stat strip, CountUp animation, IntersectionObserver trigger |
| 3 | ServicesPractice | `#services` | 7-tab interactive selector, navy detail panel |
| 4 | Industries | `#industries` | 6-card grid on navy background |
| 5 | Approach | `#approach` | 4-step numbered process |
| 6 | CoreExpertise | — | 2-col Software Dev + IT Training |
| 7 | AboutWhyUs | `#about` | 4-strength cards on `#F3F5F9` |
| 8 | ClientsMarquee | `#clients` | 3 real client logos, static non-animated display |
| 9 | ContactCTA | `#contact` | Teal band, routes to `/contact` |

### About Page Sections (8 sections)

Hero → Who We Are → What We Do → Mission & Vision → Our Approach → Core Values → Why Choose Us → CTA Band

### Interactive Functionality

| Feature | Implementation |
|---|---|
| Service tab selector | React state (`selectedIndex`), scroll-into-view on mobile |
| Hero search | Form submit → `findServiceIndexByQuery()` → scrolls to `#services` |
| Quick-jump tags | Click → `onSelectPractice(index)` passed down from HomePage |
| Contact form | 7 fields, field-level validation, `onBlur` touch tracking, mailto fallback |
| CountUp animation | Custom component, `IntersectionObserver`, `requestAnimationFrame` |
| Cookie consent | `CookieConsentContext`, localStorage key `tricube_cookie_consent`, 365-day expiry |
| Cookie settings modal | Focus trap, `triggerRef` focus return on close, Escape key |
| Mobile nav | Slide-in drawer, body scroll lock, Escape key, `aria-expanded` |
| Scroll active section | `IntersectionObserver` on scroll, updates pill nav active state |
| AOS animations | `fade-up`, `fade-right`, `fade-left`, `zoom-in`; `prefers-reduced-motion` guard |
| SPA routing | `vercel.json` rewrites all paths to `/index.html` |

---

## 3. Existing Design System

### Brand Colours

| Token | Hex | Usage |
|---|---|---|
| Navy (primary) | `#14264F` | Background, headings, buttons |
| Teal (action) | `#1F7A6E` / `#1B6F64` | Accents, links, step numbers, hover |
| Amber | `#C98A1B` | Accent bars, decorative |
| Light navy text | `#C9D2DE` | Footer body text, utility bar |
| Teal light text | `#8FD8CB` | Hero badge, service panel labels |
| Body dark | `#33435A` | Section body paragraphs |
| Body mid | `#4A5A6E` / `#55657D` | Stat labels, secondary text |
| Border | `#D5DBE3` | All borders |
| Footer dark border | `#34466E` | Footer dividers |
| Surface light | `#F3F5F9` | Stat strip, service tabs, Why TriCube |
| Form surface | `#F8FAFC` | Contact form section |

### Typography

| Role | Font | Weight | Size |
|---|---|---|---|
| Display headings (h1/h2) | Fraunces (serif) | 600 | `clamp()` fluid sizing |
| Body / UI | Plus Jakarta Sans | 400–600 | 13px–21px |
| Utility labels | Plus Jakarta Sans | 600 | 12–13px, 0.12–0.16em tracking |

### Spacing Conventions

- Section padding: `clamp(64px, 8vw, 112px)` vertical, `clamp(20px, 4vw, 40px)` horizontal
- Max-width container: `1240px` centred
- All `box-sizing: border-box`

### Responsive Breakpoints (in `global.css`)

| Breakpoint | Trigger |
|---|---|
| ≤900px | Hide desktop nav, show hamburger; re-stack step grid, coregrid, strengths, indgrid, stats |
| ≤768px | Hide location in utility bar |
| ≤767px | Contact form 2-col → 1-col |
| ≤560px | Hide contact button in header; re-stack steps/strengths to 1-col |
| ≤480px | Utility bar font smaller |
| ≤360px | Hide utility nav links |

---

## 4. Baseline Template Design Breakdown

**File:** `TriCube Digital Solutions Website – Homepage.html`
**Type:** Self-contained bundled HTML artifact (Claude Design format, ~2.4 MB)
**Canvas:** 1440 × 3900 px design canvas

### Baseline Fonts

| Font | Usage in Baseline | Difference from React site |
|---|---|---|
| `Source Serif 4` | Display headings, logo, stat numbers | ⚠ Different from React site's `Fraunces` |
| `IBM Plex Sans` | Body text, UI | ⚠ Different from React site's `Plus Jakarta Sans` |

### Baseline Colour Palette

Identical to the React site's palette:
- Navy `#14264F`, Teal `#1B6F64` / `#1F7A6E`, Amber `#C98A1B`
- Surface `#F3F5F9`, borders `#D5DBE3`, body `#33435A`

### Baseline Sections (render order)

| # | Section | id | Key features |
|---|---|---|---|
| 1 | Utility bar | — | About / Newsroom / Careers links |
| 2 | Header | — | Logo + nav + "Contact us" CTA |
| 3 | Hero | `#top` | Full-bleed video BG, same overlay, search card, quick-jump tags |
| 4 | At a Glance stats | — | 5-col strip with `[NUMBER]` placeholders |
| 5 | Services | `#services` | Same 7-tab selector layout |
| 6 | Industries | `#industries` | Same 2-col grid on navy, 6 items |
| 7 | Approach | `#approach` | Same 4-step numbered process |
| 8 | Core Expertise | `#expertise` | Same 2-col Software Dev + IT Training |
| 9 | **Insights** | `#insights` | ⚠ **Present in Baseline, ABSENT in React site** — 3-column article cards |
| 10 | Why TriCube | `#about` | Same 4-strength cards |
| 11 | Clients | `#clients` | 8 logo placeholders in marquee |
| 12 | Contact band | `#contact` | Same teal band with mailto CTA |
| 13 | Footer | — | Same 4-col structure + copyright |

### Baseline Logo Treatment

The Baseline renders the logo as an **inline SVG polygon** (amber top face, teal-blue left face, green right face) rather than loading `logo.png`. This is a design artifact of the template tool — the React site's real `logo.png` and `tricube-emblem.png` already exist and must be used.

The Baseline logo wordmark reads **TRI·CUBE** (with a teal `·` separator) using Source Serif 4. The React site reads **TRICUBE** in Fraunces with no separator dot.

---

## 5. Section-by-Section TriCube Content Mapping

| Baseline Section | Maps to Existing React Component | Content match | Action needed |
|---|---|---|---|
| Utility bar | `Navbar.jsx` — utility bar | Partial — Baseline has "Newsroom" and "Careers" links not in React site | Keep React site's existing About + Contact + email + location |
| Header / Nav | `Navbar.jsx` — header | Match (Services / Industries / How we work / About + "Contact us") | Font change: Source Serif 4 → Fraunces for logo text |
| Hero | `sections/Hero.jsx` | Near-identical layout and copy | Font change: Source Serif 4 → Fraunces for h1 |
| Stats strip | `sections/ImpactStats.jsx` | Exact structural match | Real data already in `stats.js` (500+, Salem, 1, 20+, 6+) |
| Services | `sections/ServicesPractice.jsx` | Exact structural match | Real data already in `services.js` |
| Industries | `sections/Industries.jsx` | Exact structural match (6 items) | Real data already in `industries.js` |
| Approach | `sections/Approach.jsx` | 4-step match (Understand → Plan → Build → Support) | Copy match; font change only |
| Core Expertise | `sections/CoreExpertise.jsx` | Exact 2-col match | Copy match; font change only |
| **Insights** | **Not in React site** | **Missing section** | ⚠ Decision required — add or omit |
| Why TriCube | `sections/AboutWhyUs.jsx` | Exact 4-strength card match | Copy match; font change only |
| Clients | `sections/ClientsMarquee.jsx` | Match (marquee strip) | Real logos exist; Baseline has placeholder boxes |
| Contact band | `sections/ContactCTA.jsx` | Match (teal band + white CTA button) | Real email already set; routing to `/contact` page |
| Footer | `components/layout/Footer.jsx` | Near-match (4 columns) | Baseline footer has "Newsroom" / "Careers" / "Terms" / "Cookies" / "Accessibility" links not in React site |

---

## 6. Key Differences Between Baseline and React Site

### Font System (Primary Difference)

| Element | Baseline | React Site | Risk |
|---|---|---|---|
| Headings (h1–h3) | Source Serif 4 | Fraunces | Medium — both are optical-size serif fonts; visual result similar |
| Body / UI | IBM Plex Sans | Plus Jakarta Sans | Medium — both are geometric humanist sans; visual result similar |

The Baseline font system is a designer's placeholder. Adapting to the Baseline would mean changing both font imports and every `fontFamily` reference in JSX. Alternatively, the Baseline's visual design could be adapted while keeping Fraunces + Plus Jakarta Sans.

### Sections Present in Baseline but Not in React Site

| Section | Baseline | React Site |
|---|---|---|
| Insights / Newsroom | ✅ 3-col article cards | ❌ Absent |
| Careers link | ✅ In utility bar + footer | ❌ Absent |
| Terms of Use | ✅ Footer link | ❌ Absent |
| Accessibility | ✅ Footer link | ❌ Absent |
| Cookies footer link | ✅ Footer link | ✅ "Cookie Settings" button already present |

### Sections in React Site but Not in Baseline

| Section | React Site | Baseline |
|---|---|---|
| Privacy Policy page | ✅ `/privacy-policy` | ❌ Only a link placeholder |
| 404 Not Found page | ✅ `/not-found` | ❌ Absent |
| Cookie consent system | ✅ Full GDPR banner + modal + localStorage | ❌ Absent |
| Contact page (full form) | ✅ 7-field validated form | ❌ Only a mailto CTA button |
| About page (8 sections) | ✅ Full dedicated page | ❌ Inline "Why TriCube" section only |

### Industries Count Discrepancy

| Source | Industries |
|---|---|
| `src/data/industries.js` | 6 items |
| `src/components/layout/Footer.jsx` | 8 items (adds Energy & Utilities + Public Sector) |
| Baseline template | 6 items |

The Footer has 8 industries while the data file and Baseline have 6. The Footer's list was previously approved and is correct — the data file would need 2 items added if the Industries section is to match the footer.

---

## 7. Existing Functionality Preservation Checklist

The following must remain fully functional after any redesign phase:

| Feature | File(s) | Preservation requirement |
|---|---|---|
| React Router SPA navigation | `App.jsx`, `vercel.json` | All 5 routes must remain |
| AOS scroll animations | `App.jsx` (init), every section | `prefers-reduced-motion` guard must be kept |
| Hero video fallback | `sections/Hero.jsx` | Static poster fallback for reduced-motion and error states |
| Hero search → service scroll | `sections/Hero.jsx`, `pages/HomePage.jsx` | `onSelectPractice` prop chain |
| Quick-jump tags | `sections/Hero.jsx` | Tags must still navigate to correct service index |
| Services tab selector | `sections/ServicesPractice.jsx` | Mobile scroll-into-view, `aria-pressed` |
| CountUp on scroll | `sections/ImpactStats.jsx`, `components/ui/CountUp.jsx` | IntersectionObserver trigger |
| Cookie consent | `context/CookieConsentContext.jsx`, banners | localStorage key, focus management, Escape key |
| Contact form | `pages/ContactPage.jsx` | All 7 fields, validation, consent checkbox, mailto submission |
| Mobile navigation | `components/layout/Navbar.jsx` | Drawer, body scroll lock, Escape key, focus trapping |
| Privacy Policy page | `pages/PrivacyPolicyPage.jsx` | Route + Cookie Settings button |
| 404 page | `pages/NotFoundPage.jsx` | Catch-all route |

---

## 8. Responsive Design Requirements

The Baseline template is a 1440px design canvas and does not contain responsive CSS beyond the classes already in the React site's `global.css`. The React site's existing responsive breakpoints must be preserved and extended as needed:

| Width | Key layout changes required |
|---|---|
| ≤900px | Nav hidden → hamburger; step grid 4-col → 2-col; strengths 4-col → 2-col |
| ≤768px | Utility bar location hidden |
| ≤767px | Contact form 2-col → 1-col |
| ≤560px | Header contact btn hidden; step/strengths → 1-col |

Any new sections added from the Baseline (e.g. Insights) must include responsive rules at the same breakpoints.

---

## 9. Required Assets and Dependencies

### Fonts

| Font | Current source | Baseline source | Action |
|---|---|---|---|
| Fraunces | `index.html` Google Fonts link | Not used | Keep as-is or replace with Source Serif 4 |
| Plus Jakarta Sans | `index.html` Google Fonts link | Not used | Keep as-is or replace with IBM Plex Sans |
| Source Serif 4 | Not used | Google Fonts | Only needed if font system changes |
| IBM Plex Sans | Not used | Google Fonts | Only needed if font system changes |

**Recommendation:** Keep Fraunces + Plus Jakarta Sans. Adapting the visual design (spacing, type scale, section structure) rather than the font choices avoids touching every `fontFamily` reference across all JSX files.

### Images / Assets Needed

| Asset | Status | Notes |
|---|---|---|
| `logo.png` | ✅ Exists | Navbar |
| `tricube-emblem.png` | ✅ Exists | Footer, mobile drawer |
| `hero-video.mp4` | ✅ Exists | Homepage hero |
| `hero-poster.jpg` | ✅ Exists | Hero fallback |
| `about-hero.png` | ✅ Exists | About page background |
| `contact-hero.png` | ✅ Exists | Contact page background |
| `clients/hawklyn-tech-transparent.png` | ✅ Exists | ClientsMarquee |
| `clients/skillup.png` | ✅ Exists | ClientsMarquee |
| `clients/jas-3d-printing.png` | ✅ Exists | ClientsMarquee |
| Insights article images | ❌ Not present | Only needed if Insights section is added |

### Dependencies

No new npm dependencies are required. All Baseline design features are achievable with the existing stack.

---

## 10. Potential Implementation Risks

| Risk | Severity | Detail |
|---|---|---|
| Font replacement | Medium | Changing Fraunces → Source Serif 4 requires updating `index.html` font imports AND every `fontFamily` JSX prop across all section and page components (~40+ occurrences). |
| Insights section | Medium | Requires new content (article title, date, category, description) for each card. No real blog exists yet — placeholder content would be needed initially. Requires a new data file, new component, and integration into `HomePage.jsx`. |
| Industries data gap | Low | `industries.js` has 6 items; Footer has 8. If the Industries section is updated to show 8, the data file needs 2 new entries (Energy & Utilities, Public Sector) with descriptions. |
| Baseline logo rendering | Low | Baseline uses an inline SVG polygon for the logo, not `logo.png`. The React site uses the real image asset. No action needed — React site's approach is correct. |
| Contact form → Baseline mailto | Low | Baseline's contact CTA is a simple mailto button; the React site has a full validated form at `/contact`. Do not simplify — keep the full form. |
| Careers / Newsroom links | Low | Baseline adds "Careers" and "Newsroom" to utility bar and footer. These pages do not exist. If added as links, they require either new pages or will be non-functional anchors. |
| `{{accent}}` and `{{items}}` placeholders | Low | Baseline contains template variables (`{{accent}}`, `{{items}}`, `{{sel.title}}`). These are runtime substituted in the artifact's execution context — not literal strings to copy. All affected sections already have correct React implementations. |

---

## 11. Recommended Implementation Phases

### Phase 2A — Typography & Section Structure (Low risk)

Apply Baseline's visual proportions, spacing and type hierarchy to existing components **without changing the font families**:

- Adjust `font-size` and `line-height` values to match Baseline proportions
- Align section `padding` values to Baseline's fixed `112px 40px`
- Standardise heading sizes (h2: 44px; h3: 30px) to match Baseline
- Align stat strip to Baseline (left-aligned values, not centred)
- **Files changed:** `global.css`, `sections/*.jsx`, `pages/AboutPage.jsx`, `pages/ContactPage.jsx`

### Phase 2B — Industries Data Completion (Low risk)

Add Energy & Utilities and Public Sector to `industries.js` with descriptions to match the footer:

- **Files changed:** `src/data/industries.js`, `src/sections/Industries.jsx` (if 6 → 8 items needs layout adjustment)

### Phase 2C — Insights Section (Medium risk — requires content decision)

Add an Insights/Blog section to the homepage if content is available:

- New `src/data/insights.js` with article entries (or placeholders)
- New `src/sections/Insights.jsx` component (3-column article card layout)
- Register in `HomePage.jsx` between CoreExpertise and AboutWhyUs
- Add `#insights` to Navbar links
- **Files changed:** 3 new files + `Navbar.jsx` + `Footer.jsx` + `HomePage.jsx`

### Phase 2D — Footer & Utility Bar Updates (Low risk)

Align footer and utility bar to Baseline:

- Add Terms of Use, Accessibility footer links (can link to `/privacy-policy` initially)
- Add Newsroom / Careers utility links if pages exist
- **Files changed:** `Footer.jsx`, `Navbar.jsx`

### Phase 2E — Logo Wordmark (Low risk)

Optionally adopt Baseline's `TRI·CUBE` wordmark style (teal separator dot):

- Change Navbar logo span from `TRICUBE` to `TRI<span>·</span>CUBE`
- **Files changed:** `Navbar.jsx`, `Footer.jsx`

---

## 12. Files Expected to Change During Implementation

| File | Phase(s) | Type of change |
|---|---|---|
| `src/styles/global.css` | 2A | Spacing, type scale |
| `src/sections/Hero.jsx` | 2A | Font size, type scale |
| `src/sections/ImpactStats.jsx` | 2A | Stat alignment, font sizes |
| `src/sections/ServicesPractice.jsx` | 2A | Font sizes, padding |
| `src/sections/Industries.jsx` | 2A, 2B | Font sizes; new industry items |
| `src/sections/Approach.jsx` | 2A | Font sizes |
| `src/sections/CoreExpertise.jsx` | 2A | Font sizes |
| `src/sections/AboutWhyUs.jsx` | 2A | Font sizes |
| `src/sections/ClientsMarquee.jsx` | 2A | Minor layout |
| `src/sections/ContactCTA.jsx` | 2A | Font sizes |
| `src/data/industries.js` | 2B | Add 2 items |
| `src/sections/Insights.jsx` | 2C | **New file** |
| `src/data/insights.js` | 2C | **New file** |
| `src/pages/HomePage.jsx` | 2C | Add Insights import |
| `src/components/layout/Navbar.jsx` | 2D, 2E | Footer links, logo dot |
| `src/components/layout/Footer.jsx` | 2D, 2E | Additional links, logo dot |
| `index.html` | Font change only | Add Source Serif 4 / IBM Plex Sans (if font swap approved) |
| `src/pages/AboutPage.jsx` | 2A | Font sizes |
| `src/pages/ContactPage.jsx` | 2A | Font sizes |

---

## 13. Files and Functionality That Must Remain Untouched

| File | Reason |
|---|---|
| `src/context/CookieConsentContext.jsx` | GDPR consent system — no visual redesign needed |
| `src/components/ui/CookieConsentBanner.jsx` | Fully functional |
| `src/components/ui/CookieSettingsModal.jsx` | Fully functional |
| `src/pages/PrivacyPolicyPage.jsx` | Complete, correct content |
| `src/pages/NotFoundPage.jsx` | Complete, correct |
| `src/components/ui/CountUp.jsx` | Utility component |
| `src/components/ui/PillNav.jsx` + `.css` | Complex interactive component |
| `src/components/common/ScrollToTop.jsx` | Utility component |
| `vercel.json` | SPA routing config |
| `src/data/services.js` | Real content |
| `src/data/stats.js` | Real content |
| `src/data/about.js` | Real content |
| `src/App.jsx` | Routes, AOS init, provider wiring |
| `public/assets/` (all images) | Real brand assets |

---

## 14. Summary

The Baseline HTML template and the existing React site share the same:
- Brand colours (identical)
- Section structure and copy (all major sections match)
- Layout conventions (1240px container, same grid patterns)
- Interactive patterns (tab selector, stats strip, marquee, search card)

**The primary differences are:**

1. **Font families** — Baseline uses Source Serif 4 + IBM Plex Sans; React site uses Fraunces + Plus Jakarta Sans. Both pairs are visually compatible. Recommendation: **keep existing fonts**.
2. **Insights / Newsroom section** — present in Baseline, absent from React site. Requires content decision.
3. **Industries count** — 6 in data file vs. 8 in footer. Needs data file update.
4. **Typography scale** — Baseline uses fixed pixel sizes (68px h1, 44px h2, 40px h3); React site uses `clamp()` fluid sizing which is more robust. Recommendation: keep `clamp()` sizing but align ratios.
5. **Additional links** — Baseline includes Careers, Newsroom, Terms of Use, Accessibility.

No structural redesign is required. The adaptation work is primarily **typographic refinement, data completion, and optional new sections**.

---

*Read-only audit complete. No files were modified. Awaiting approval before implementation begins.*
