# Contact Hero Background Image Fix Report
## TriCube Digital Solutions

> **Status:** Complete. Build passing. No commit, push or deployment.
> **Date:** 2 December 2026
> **Build:** `✓ built in 1.63s — 0 errors, 0 warnings`

---

## 1. Problem Identified

After inspecting `public/assets/contact-hero.png`, the image is a branded marketing graphic with the following composition:

| Region | Content |
|---|---|
| Left half | TriCube logo, large "Get in Touch" heading, description text, Collaborate/Innovate/Grow icon row |
| Right half | Glowing contact icons (email, phone, location, @), globe, plant — purely visual |

With `backgroundPosition: 'center center'`, the left half of the image (containing the embedded "Get in Touch" heading) was visible directly behind the actual Hero heading, causing two overlapping headings to compete.

---

## 2. Fix Applied

**File:** `src/pages/ContactPage.jsx` — Hero section only

### Change 1 — `backgroundPosition`

```js
// Before
backgroundPosition: 'center center'

// After
backgroundPosition: 'right center'
```

Shifting to `right center` crops out the left half of the image (which contains the embedded text and logo) and shows only the right half — the clean visual elements: glowing email/phone/@ icons, globe and desk. No embedded text is visible behind the Hero content.

### Change 2 — Overlay

```js
// Before (flat overlay)
background: 'rgba(14,28,58,0.62)'

// After (directional gradient)
background: 'linear-gradient(to right, rgba(10,22,50,0.78) 0%, rgba(10,22,50,0.65) 50%, rgba(10,22,50,0.42) 100%)'
```

The gradient is heavier at the left/centre (behind the centered Hero text) for readability, and lighter toward the right edge so the contact icons in the background remain subtly visible. This avoids a heavy flat overlay while maintaining professional TriCube colour balance.

---

## 3. What Was Preserved

- Section `id`, height, padding, `boxSizing`, `textAlign`, `overflow`
- All Hero text: amber accent bar, teal badge, `<h1>`, description paragraph
- All `data-aos` animations
- All Contact page sections below the Hero (contact info, form, validation, submission)

---

## 4. Responsive Behaviour

| Breakpoint | Background behaviour |
|---|---|
| Desktop (≥1024px) | Right portion of image fills full width; icons visible in background |
| Tablet (600–1023px) | `cover` scales naturally; `right center` anchor keeps icons in frame |
| Mobile (<600px) | Narrow viewport — right-anchored image shows the icon cluster at centre-right; gradient ensures heading readability |

---

## 5. Build Result

```
vite v5.4.21 building for production...
✓ 70 modules transformed.
dist/index.html                   0.92 kB │ gzip:  0.49 kB
dist/assets/index-CjH4Pd7m.css   40.39 kB │ gzip:  5.65 kB
dist/assets/index-DYvMW3mT.js   318.38 kB │ gzip: 93.98 kB
✓ built in 1.63s
0 errors · 0 warnings
```

---

*No files committed, pushed or deployed. Fix complete — awaiting review.*
