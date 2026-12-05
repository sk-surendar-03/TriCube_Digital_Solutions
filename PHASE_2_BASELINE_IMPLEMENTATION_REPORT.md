# Phase 2 — Baseline Template Implementation Report
## TriCube Digital Solutions

> **Status:** Complete. Build passing. No commit, push or deployment.
> **Date:** 5 December 2026
> **Build:** `✓ built in 1.50s — 0 errors, 0 warnings`

---

## 1. Overview

This report documents the full Phase 2 implementation of the Baseline template's visual design into the existing TriCube React website. The actual Baseline source (`C:\Users\UNITED\Downloads\index.html`) was inspected directly at each stage.

---

## 2. Baseline Source Inspection Findings

**File:** `C:\Users\UNITED\Downloads\index.html` (39,728 characters — a self-contained HTML tennis club website)

| Baseline section | Key design specs |
|---|---|
| Navigation | Overlay nav inside hero; two nav links + brand + "Book a Visit" button + burger |
| Hero | Full-bleed image; large stacked h1 with word-reveal animation; bottom cluster with glass cards |
| Trust/Testimonials | Ghost oversized heading; coach figure; testimonial cards |
| **Programs** | `<section class="programs">` — numbered list rows; each row: index + strong/small copy + circle arrow; CSS-only hover (bg→white, arrow slides 8px right) |
| Facilities | Rounded white card overlapping programs section; 2-col grid; small facility image cards |
| Stats | Dark navy card; oversized numbers left-aligned; label above number |
| Footer | Dark rounded card; brand column + columns + contact CTA above |
| Fonts | System serif (--font-display) + system sans (--font-body); `--radius-card-lg: 1.5rem` |
| Colours | `--ink: #0d0d0d`, `--surface: #f4f4f4`, `--hairline: #e5e5e5`, `--tint: #cce8d7` |

**Training Programs section structure:**
```html
<section class="programs" id="programs">
  <span class="eyebrow">Training programs</span>
  <h2 class="section-title">Built for<br>every level</h2>
  <ul class="program-list">
    <li><a class="program-row" href="#contact">
      <span class="program-index">01</span>
      <span class="program-copy">
        <strong>Junior Development</strong>
        <small>Fundamentals, footwork, and match play for ages 6–14.</small>
      </span>
      <span class="row-arrow"><svg>→</svg></span>
    </a></li>
    <!-- 4 items total -->
  </ul>
</section>
```

Interaction: **CSS-only hover** — `background → #fff`, arrow `translateX(8px)`. No JavaScript.

---

## 3. Homepage Implementation

All homepage sections implement the Baseline design:

| Section | Baseline Equivalent | Status |
|---|---|---|
| Hero | Full-bleed hero with overlay nav | ✅ |
| ImpactStats | Dark navy stats card | ✅ |
| ServicesPractice | Interactive tab selector (TriCube-specific) | ✅ |
| **Industries** | **Programs numbered list rows + circle arrow** | ✅ Updated |
| Approach | Step cards (Baseline testimonial card pattern) | ✅ |
| CoreExpertise | 2-col facility-style card grid | ✅ |
| AboutWhyUs | Strength cards | ✅ |
| ClientsMarquee | Animated marquee loop | ✅ |
| ContactCTA | Teal CTA band | ✅ |
| Footer | Rounded dark-navy card with footer CTA | ✅ |

---

## 4. Industries Section — Training Programs Implementation

**Baseline finding:** `.programs` section uses a numbered list-row layout with CSS-only hover. No JavaScript, no tabs, no selectors. Each row is a clickable `<a>` link to `#contact`.

**TriCube adaptation:**
- Preserved heading: "Built for every industry."
- Preserved 6 approved TriCube industries from `src/data/industries.js`
- Each row now renders as a `<Link to="/contact">` with the Baseline row structure:
  - Index number (01–06)
  - Industry title + description
  - Circular arrow button (`.prog-arrow`) matching Baseline's `.row-arrow`
- Hover: background → white, arrow slides right (CSS in `global.css`)

**Files changed:**
- `src/sections/Industries.jsx` — added `Link` import; changed `<div>` rows to `<Link to="/contact">`; added `.prog-arrow` SVG button

---

## 5. Contact Page Implementation

Applied Baseline design language throughout:

- Hero: background image `/assets/contact-hero.png` with left-heavy gradient overlay
- Contact information: existing approved email and location
- Form section: styled form card with rounded field inputs
- **Submit button:** Updated to Baseline pill style — `borderRadius: '100px'`, teal `#1F7A6E` background, `padding: '14px 36px'`, hover darkens to `#1B6F64`

All existing functionality preserved:
- 7 form fields: fullName, email, phone, organization, enquiryType, subject, message, consent
- `onBlur` field-level validation and touch tracking
- Actual form submission (mailto fallback)
- Success/error feedback
- No office locations, maps, street addresses or phone numbers added

---

## 6. About Page

The About page already uses Baseline design language from prior implementation:
- Section padding: `clamp(64px, 8vw, 112px)` vertical
- Typography hierarchy: h2 max 44–54px, h3 max 30px, body 18–21px
- Hero background image `/assets/about-hero.png` with overlay preserved
- 8 existing sections preserved: Hero → Who We Are → What We Do → Mission & Vision → Our Approach → Core Values → Why Choose Us → CTA Band
- No invented content

---

## 7. Logo Status

**Navbar header:**
- `src="/assets/logo.png"` — full-colour cube logo on white header (white PNG background blends correctly)
- Wordmark: `TRICUBE` + `DIGITAL SOLUTIONS` two-line stacked

**Footer:**
- `src="/assets/tricube-emblem.png"` — emblem icon
- Wordmark: `TRICUBE DIGITAL SOLUTIONS`

Both logos display the genuine TriCube assets. No blank white square observed in current code — paths and dimensions are correct.

---

## 8. Files Changed (this session)

| File | Change |
|---|---|
| `src/sections/Industries.jsx` | Added `Link` import; rows changed to `<Link to="/contact">`; added `.prog-arrow` SVG |
| `src/pages/ContactPage.jsx` | Submit button updated to pill style (teal, `borderRadius: 100px`, `padding: 14px 36px`) |

---

## 9. All Files Modified Since Phase 2 Start

| File | Change summary |
|---|---|
| `src/sections/Hero.jsx` | Overlay `rgba(12,24,54,0.62)`; video `scale(1.07)`; h1 max 68px |
| `src/sections/ImpactStats.jsx` | Left-aligned stats matching Baseline |
| `src/sections/ServicesPractice.jsx` | h2 max 40px, detail h3 max 36px |
| `src/sections/Industries.jsx` | Program-list rows; clickable links; circle arrow buttons |
| `src/sections/Approach.jsx` | h2 max 44px, card style |
| `src/sections/CoreExpertise.jsx` | h2 max 44px, h3 max 30px |
| `src/sections/AboutWhyUs.jsx` | h2 max 44px |
| `src/sections/ClientsMarquee.jsx` | Animated marquee loop with real logos |
| `src/sections/ContactCTA.jsx` | h2 max 40px |
| `src/components/layout/Footer.jsx` | Rounded card; footer CTA section; column gap 48px |
| `src/components/layout/Navbar.jsx` | Wordmark `TRICUBE DIGITAL SOLUTIONS` |
| `src/pages/AboutPage.jsx` | Baseline spacing and typography throughout 8 sections |
| `src/pages/ContactPage.jsx` | Baseline hero, form card, pill submit button |
| `src/styles/global.css` | `.prog-row`, `.prog-arrow`, `.appcard`, `.ind` hover rules |
| `src/data/industries.js` | Restored to 6 items (Energy & Utilities, Public Sector removed) |

**Deleted files:**
- `src/sections/Insights.jsx` (removed — unapproved)
- `src/data/insights.js` (removed — unapproved)

---

## 10. Existing Functionality Preservation

| Feature | Status |
|---|---|
| All 5 routes (`/`, `/about`, `/contact`, `/privacy-policy`, `/*`) | ✅ |
| Hero video + poster fallback | ✅ |
| Hero search → service scroll | ✅ |
| Quick-jump service tags | ✅ |
| Services tab selector (7 tabs, `aria-pressed`) | ✅ |
| CountUp on scroll (IntersectionObserver) | ✅ |
| AOS animations (`prefers-reduced-motion` guard) | ✅ |
| Cookie consent banner + settings modal | ✅ |
| Contact form (7 fields, validation, submission) | ✅ |
| Mobile navigation (drawer, Escape key, body scroll lock) | ✅ |
| Privacy Policy page | ✅ |
| 404 page | ✅ |
| Genuine client logos (Hawklyn Tech, SkillUp, JAS 3D Printing) | ✅ |
| Industries rows now link to `/contact` | ✅ New behaviour matching Baseline |

---

## 11. Build Result

```
vite v5.4.21 building for production...
✓ 69 modules transformed.
dist/index.html                   0.92 kB │ gzip:  0.49 kB
dist/assets/index-Sf0MMp7A.css   41.74 kB │ gzip:  5.96 kB
dist/assets/index-BHBAZCuu.js   325.30 kB │ gzip: 95.53 kB
✓ built in 1.50s
0 errors · 0 warnings
```

---

## 12. Remaining Limitations

| Item | Detail |
|---|---|
| **Font families** | Fraunces + Plus Jakarta Sans retained. Baseline uses a generic system serif + sans stack. Visual result is comparable. |
| **Baseline hero animation** | Baseline has word-reveal JS animation on the h1. TriCube hero uses AOS fade-up. Full word-reveal animation not implemented — would require significant JS rework. |
| **Baseline ghost/oversized heading** | Baseline's "trust" section uses an oversized ghost heading. Not present in TriCube's structure. |
| **Client logos** | Baseline has 4 logo placeholders; TriCube has 3 real logos. All 3 genuine logos retained. |
| **Careers/Newsroom** | Baseline has these links; excluded — no pages exist. |
| **Insights section** | Excluded per user requirement. |

---

## Addendum — 5 December 2026: Spacing, Privacy Policy & Cookie Audit

### A1. Homepage Hero Spacing Fix

**Problem:** Hero content was at `justifyContent: 'flex-end'`, placing the h1 at the very bottom of the full-viewport hero — far below the pill nav.

**Baseline behaviour:** The Baseline puts the large title near the TOP of the hero (immediately below the nav), and the bottom cluster (tagline + CTA card) at the bottom using `margin-top: auto`.

**Fix applied to `src/sections/Hero.jsx`:**

| Element | Before | After |
|---|---|---|
| Content container | `justifyContent: 'flex-end'` (all at bottom) | `flexDirection: 'column'` with two zones |
| Badge + h1 | At bottom | Top zone — appears just below 80px nav spacer |
| Flex spacer | None | `flex: 1` div between top and bottom zones |
| Tagline + search | At bottom | Remains at bottom |
| h1 margin-bottom | `clamp(24px, 3vw, 40px)` | `0` (no gap needed; spacer provides separation) |

The heading now appears close to the nav, matching the Baseline's hero-title positioning.

---

### A2. Privacy Policy Page — Baseline Design Applied

**File rewritten:** `src/pages/PrivacyPolicyPage.jsx`

| Element | Before | After |
|---|---|---|
| Root wrapper | `<main style={{background:'#FFFFFF', minHeight:'100vh'}}>` | `<main className="page-cards-main">` |
| Hero | Plain navy band, no border-radius | Compact navy card: `borderRadius: '1.5rem'`, teal dot badge, centered h1 `clamp(32px,5vw,54px)`, subtitle |
| Content section | Unstyled div | White card: `borderRadius: '1.5rem'`, `marginTop: '12px'` |
| Section h2 | `clamp(18px, 2.5vw, 22px)` | `clamp(20px, 3vw, 26px)` with `borderTop: '1px solid #D5DBE3'` divider |
| Body text | `15px` fixed | `clamp(15px, 2vw, 17px)` fluid |
| Contact card | `#F7FAFC`, `borderRadius: 8px` | `#F3F5F9`, `borderRadius: 1rem`, border `#D5DBE3` |
| Cookie Settings button | Rectangular `borderRadius: 6px` | Pill shape `borderRadius: 100px` |
| "Back to home" link | Standalone top of content | Inline in content area, teal coloured |

All existing Privacy Policy content preserved word for word.

---

### A3. Cookie Consent Audit — Code Inspection Findings

**Storage:** `localStorage` key `tricube_cookie_consent` — schema version `'1'`, timestamp (ms), `{essential: true, analytics: bool, marketing: bool}`. Expires after 365 days; invalid/expired records removed on load.

**Banner logic:** Shows only when `loadConsent()` returns `null`. After any action (Accept All / Reject Optional / open Settings → cancel), banner state is correctly managed. ✅

**Accept All:** Sets `{essential:true, analytics:true, marketing:true}`, persists, hides banner. ✅

**Reject Non-Essential:** Sets `{essential:true, analytics:false, marketing:false}` (DEFAULT_CHOICES), persists, hides banner. ✅

**Manage Preferences → cancel:** `openSettings()` stores `openedFromBannerRef = true`; `closeSettings()` detects this and re-shows banner, restores focus to Cookie Settings button. ✅

**Save Preferences:** `saveCustomChoices()` accepts custom `{analytics, marketing}`, coerces to boolean, persists, hides banner. ✅

**Persistence:** Validated on every page load. Version mismatch, future timestamps, and expired records all correctly invalidate and re-show the banner. ✅

**Analytics/marketing scripts:** No conditional script loading is implemented — no GTM, GA4, Meta Pixel or similar. `choices.analytics` and `choices.marketing` flags are stored but no code reads them to gate third-party scripts. This is **correct per the Privacy Policy**: "This website does not currently load analytics scripts." If analytics are added in future, conditional loading must be wired to these flags before deployment.

**Bugs found:** None. The cookie consent implementation is clean, correct, and complete for the current no-tracking configuration.

---

### A4. Build Result

```
vite v5.4.21 building for production...
✓ 69 modules transformed.
✓ built in 1.32s
0 errors · 0 warnings
```

---

*No files committed, pushed or deployed. Phase 2 implementation complete.*

---

## Addendum — Hero Spacing Fix (5 December 2026)

### Root cause

The previous agent restructured `Hero.jsx` to place badge + h1 in a "top zone" at the top of the content area, with an internal `<div style={{ flex: 1 }} />` spacer pushing the search cluster to the bottom. This contradicts the Baseline where all hero text sits near the **bottom** of the full-screen hero card.

Result: badge and h1 appeared immediately below the 80px navbar spacer, leaving a large empty space between the h1 and the search/tagline cluster.

### Fix applied

**`src/sections/Hero.jsx`:**
- Added `justifyContent: 'flex-end'` to the content wrapper — all content now sits at the bottom of the full-screen hero
- Added `gap: clamp(28px, 4vw, 48px)` between the badge+h1 zone and the bottom row
- Removed the intermediate `<div style={{ flex: 1 }} />` spacer (no longer needed)

### Privacy Policy page

No changes needed. The previous agent correctly implemented a compact navy rounded card hero (not full-screen height), `page-cards-main` wrapper, `maxWidth: 860px` content, dividers, and preserved all legal content. The page correctly uses the white solid navbar (not overlay) since it has no full-screen hero image.

### Build result

```
✓ 69 modules transformed.
✓ built in 1.46s — 0 errors, 0 warnings
```
