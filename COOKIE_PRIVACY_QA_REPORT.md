# Phase 2 — Cookie Consent and Privacy Policy Browser QA Report

**Project:** TriCube Digital Solutions (`C:\Users\UNITED\OneDrive\Desktop\tricube_landing_page`)  
**QA Date:** 2 December 2026  
**Scope:** End-to-end browser verification of Cookie Consent (`CookieConsentContext`, `CookieConsentBanner`, `CookieSettingsModal`), Footer integration, and `/privacy-policy` (`PrivacyPolicyPage`), tested against the production preview build (`npm run build` → `npx vite preview --port 5187`).

---

## 1. Browser & Environment Details

| Property | Value |
|---|---|
| **Browser** | Headless Chrome `158.0.8127.38` (`HeadlessChrome/158.0.0.0`, CDP Protocol `1.3`) |
| **JavaScript Engine** | V8 `15.8.62.31` |
| **OS Platform** | Windows (`Win64; x64`) |
| **Target Build** | Vite v5.4.21 Production Bundle (`dist/assets/index-XTlXAv0Z.js`, `dist/assets/index-lz1a4dJm.css`) |
| **Test Runner** | Automated Chrome DevTools Protocol (CDP) E2E suite across desktop & mobile viewports |

---

## 2. Executive Summary

- **Overall Status:** **Conditional Pass with Defects Identified** (Core consent persistence, zero-tracking/zero-cookie behavior, modal opening/saving, `/privacy-policy` routing/refresh, and zero console/page errors all work, **but 7 functional, accessibility, mobile-UX, and production-readiness defects were found** and documented in Section 5 before any code fixes).
- **Console / Runtime Errors:** `0` console errors, `0` console warnings, `0` uncaught page exceptions.
- **Privacy & Tracking Audit:** `0` cookies written (`document.cookie === ""`), `0` analytics/marketing scripts loaded, `0` PII fields stored in `localStorage`.

---

## 3. End-to-End Test Scenario Results (1–15)

| # | Test Scenario | Result | Observed Details |
|---|---|---|---|
| **1** | Open website in fresh browser session (`localStorage` cleared) | **PASS** | Homepage renders cleanly; `localStorage.getItem('tricube_cookie_consent')` is `null`; `document.cookie` is `""`. |
| **2** | Verify consent banner appears | **PASS (Note Defect 3)** | `role="dialog"` (`aria-label="Cookie consent"`, `aria-modal="false"`) renders with heading `"We value your privacy"`, Privacy Policy link, and `Reject Optional`, `Cookie Settings`, `Accept All` buttons. *(Note: steals initial focus to `Reject Optional`.)* |
| **3** | Test **Accept All** | **PASS** | Clicking `Accept All` dismisses the banner and writes `{"version":"1","timestamp":...,"choices":{"essential":true,"analytics":true,"marketing":true}}`. |
| **4** | Refresh and verify banner remains hidden | **PASS** | After `Page.reload`, banner remains hidden (`false`) and `localStorage` retains `Accept All` preferences. |
| **5** | Clear consent storage and test **Reject Optional** | **PASS** | Clearing `tricube_cookie_consent` and reloading restores the banner; clicking `Reject Optional` dismisses it. |
| **6** | Verify saved preferences in `localStorage` | **PASS** | Saved record is `{"version":"1","timestamp":...,"choices":{"essential":true,"analytics":false,"marketing":false}}`; remains hidden after reload; `document.cookie === ""`. |
| **7** | Test custom category preferences | **PASS** | Toggling `Analytics Cookies` ON (`aria-checked="true"`), keeping `Marketing Cookies` OFF (`aria-checked="false"`), and clicking `Save Preferences` persists `{essential:true,analytics:true,marketing:false}`. Reopening confirms toggle states persist and `Essential (Local Storage)` remains `disabled` / `ALWAYS ON`. |
| **8** | Open **Cookie Settings** from the footer | **PASS** | Clicking Footer `Cookie Settings` opens `#cookie-settings-modal` (`role="dialog"`, `aria-modal="true"`). |
| **9** | Verify modal focus trapping and focus restoration | **FAIL (Defects 1 & 2)** | **Partial fail:** Forward `Tab` cycles cleanly across the 6 focusable controls (`Close` → `Analytics` → `Marketing` → `Reject Optional` → `Save Preferences` → `Accept All` → wraps to `Close`), `Shift+Tab` from `Close` wraps to `Accept All`, and closing restores focus to the Footer `Cookie Settings` button. **However:** (a) pressing `Shift+Tab` immediately after modal open (while `h2[tabindex="-1"]` is focused) escapes the modal back to the Footer button behind the backdrop; (b) opening the modal from the Banner and cancelling drops focus to `BODY`. |
| **10** | Test **Escape** and backdrop behaviour | **PASS (Note Defect 3)** | Modal closes on `Escape` and on clicking the backdrop (`15, 15`). *(Note: pressing `Escape` when the non-modal banner is visible triggers `rejectOptional()` and saves `analytics:false, marketing:false`.)* |
| **11** | Visit `/privacy-policy` directly | **PASS** | Renders `Privacy Policy | TriCube Digital Solutions`, H1 `"Privacy Policy"`, and all 11 policy sections cleanly. |
| **12** | Refresh `/privacy-policy` route | **PASS (Dev/Preview) / Host Note** | Works in Vite dev/preview (`200 OK`, all 11 sections intact after reload). **Production Note:** No `vercel.json`, `public/_redirects`, or `.htaccess` SPA fallback file exists in the project root yet. |
| **13** | Verify links between banner, modal, footer, and Privacy Policy | **PARTIAL (Defect 6)** | Footer `Privacy Policy` → `/privacy-policy` and `Cookie Settings` → modal work; Privacy Policy `Open Cookie Settings` → modal and `← Back to home` → `/` work; Banner `Privacy Policy` uses `<a href="/privacy-policy">` (full reload instead of SPA `<Link>`). **Missing:** `CookieSettingsModal` has no link to `/privacy-policy`, and `ContactPage` consent checkbox does not link to `/privacy-policy`. |
| **14** | Test desktop & mobile viewports (`320px`, `375px`, `768px`, `1024px`, `1440px`) | **PASS (Note Defect 4)** | `0px` horizontal overflow on all 5 viewports (`banner` & `modal`). **However**, at `320×700` and `375×667` the banner occupies `57%` (`396px`) and `52%` (`350px`) of viewport height respectively, and `ALWAYS ON` wraps onto two lines at `320px`. |
| **15** | Check browser console errors and accessibility issues | **PARTIAL (Defects 1, 2, 3)** | `0` console errors, `0` console warnings, `0` uncaught exceptions; `.sr-only` hides toggle state text properly (`1×1px`, `position: absolute`, `overflow: hidden`); `role="switch"` + `aria-checked` valid. Accessibility defects are detailed in Section 5 (`Shift+Tab` escape from `h2`, banner stealing focus on load, detached trigger focus on banner-to-modal cancel). |

---

## 4. Privacy & Compliance Verification

| Verification Check | Status | Verified Findings |
|---|---|---|
| **No analytics or marketing scripts load** | **PASS** | Inspected DOM `<script>` tags and CDP network traffic: only `http://localhost:5187/assets/index-XTlXAv0Z.js` loaded; external requests were strictly Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), matching Section 3 disclosure. |
| **No unnecessary cookies created** | **PASS** | `document.cookie` remained `""` across initial load, Accept All, Reject Optional, Custom Save, and `/privacy-policy`. |
| **Consent record contains no personal information** | **PASS** | `localStorage['tricube_cookie_consent']` stores only `{ version: "1", timestamp: <epoch_ms>, choices: { essential: true, analytics: <bool>, marketing: <bool> } }`. |
| **Expiry & version invalidation work** | **PARTIAL (Defect 5)** | **366-day expired timestamp** → invalidated, banner shown (`true`). **Version mismatch (`"2"`)** → invalidated, banner shown (`true`). **Corrupted JSON** → handled safely without crash, banner shown (`true`). **Defect:** Missing/non-numeric `timestamp` bypasses expiry (`Date.now() - undefined > EXPIRY_MS` evaluates to `false`). |
| **Privacy statements match actual implementation** | **FAIL (Defect 7)** | Cookies/Local Storage (`Section 3`) and Analytics/Marketing (`Section 4`) statements match the implementation, **but** `Section 2` states the contact form submits/stores data with TriCube when `ContactPage.jsx` actually uses a client-side `mailto:` launcher, `LAST_UPDATED` shows `2 December 2025`, and 5 internal `⚠` review notes are visible on the page. |

---

## 5. Identified Defects & Reproduction Steps

### Defect 1 — High (Accessibility): `Shift+Tab` from initial modal focus escapes outside `CookieSettingsModal`
- **File:** `src/components/ui/CookieSettingsModal.jsx` (lines 22, 45–56, 124–125)
- **Expected:** When the modal opens, all `Tab` and `Shift+Tab` navigation must remain trapped inside `#cookie-settings-modal`.
- **Actual:** Initial focus is placed on `<h2 id="cookie-settings-title" tabIndex={-1}>`, which is excluded from `focusable` (`[tabindex]:not([tabindex="-1"])`). The backward trap only checks `document.activeElement === first` (`Close cookie settings`), so pressing `Shift+Tab` from `h2` moves focus out of the modal onto the Footer `Cookie Settings` button behind the backdrop (`stillInsideModal: false`).
- **Reproduction Steps:**
  1. Scroll to the footer and click `Cookie Settings`.
  2. Immediately press `Shift+Tab`.
  3. Inspect `document.activeElement` — focus has exited `#cookie-settings-modal` onto the background Footer button.

### Defect 2 — Medium (UX / Accessibility): Opening `Cookie Settings` from the banner and cancelling loses focus and hides the banner without saving consent
- **Files:** `src/context/CookieConsentContext.jsx` (lines 70–73), `src/components/ui/CookieSettingsModal.jsx` (lines 19, 26–29)
- **Expected:** Cancelling the modal opened from the banner (`Escape`, `×`, or backdrop) should either restore the banner and focus to its `Cookie Settings` button, or record a clear state.
- **Actual:** `openSettings()` sets `bannerVisible` to `false` (unmounting the trigger button) while `triggerRef.current` points to the unmounted banner button. Cancelling closes the modal, sets focus to `BODY` (`activeElementAfterCancel: "BODY"`), and leaves both banner hidden (`false`) and `localStorage` `null`.
- **Reproduction Steps:**
  1. Open `/` in a fresh session (`localStorage` clear).
  2. Click `Cookie Settings` on the consent banner.
  3. Press `Escape` (or click `×` / backdrop).
  4. Observe focus drops to `<body>`, the banner is gone, and `localStorage.getItem('tricube_cookie_consent')` is still `null`.

### Defect 3 — Medium (Accessibility / UX): Banner steals initial page focus on load and silently saves `Reject Optional` on any `Escape` press
- **File:** `src/components/ui/CookieConsentBanner.jsx` (lines 13–26)
- **Expected:** Non-modal banners (`aria-modal="false"`) should not steal keyboard focus away from the top of the document on initial page load, nor hijack global `Escape` events intended for other controls (like the mobile navigation drawer or search input).
- **Actual:** On load, `rejectRef.current.focus()` immediately focuses `Reject Optional` in the bottom banner (`initialFocusedElement: "BUTTON:Reject Optional"`). Pressing `Escape` anywhere on the page invokes `rejectOptional()` and writes `{essential:true,analytics:false,marketing:false}` to `localStorage`.
- **Reproduction Steps:**
  1. Clear `localStorage` and load `/`.
  2. Check `document.activeElement` immediately — it is the bottom banner's `Reject Optional` button.
  3. Press `Escape` — banner closes and writes `rejectOptional` consent to `localStorage`.

### Defect 4 — Medium (Mobile Layout / Visual): Banner occupies >50% of small mobile viewports and `ALWAYS ON` badge wraps at `320px`
- **Files:** `src/components/ui/CookieConsentBanner.jsx` (lines 45–146), `src/components/ui/CookieSettingsModal.jsx` (lines 316–331)
- **Expected:** On mobile viewports (`320px`, `375px`), the non-modal cookie banner should remain compact enough not to obscure primary above-the-fold hero content, and status badges should stay single-line.
- **Actual:** At `320×700`, banner height is `396px` (`57%` of viewport); at `375×667`, banner height is `350px` (`52%` of viewport). Inside `CookieSettingsModal` at `320px`, the `ALWAYS ON` pill wraps onto two lines (`ALWAYS` / `ON`).
- **Reproduction Steps:**
  1. Set viewport to `320×700` with `localStorage` clear and load `/`.
  2. Observe the banner covers `396px` (`57%`) of the screen height.
  3. Click `Cookie Settings` and observe the `ALWAYS ON` badge wraps onto two lines.

### Defect 5 — Low/Medium (Data Validation): Missing or non-numeric `timestamp` in `localStorage` bypasses 365-day expiry check
- **File:** `src/context/CookieConsentContext.jsx` (lines 12–14)
- **Expected:** Any record without a valid numeric `timestamp` or valid `choices` object should fail validation and be treated as expired/invalid (`null`).
- **Actual:** `Date.now() - data.timestamp > EXPIRY_MS` evaluates `NaN > EXPIRY_MS` → `false`, accepting a record lacking `timestamp` (`missing_timestamp_shows_banner: false`).
- **Reproduction Steps:**
  1. Run `localStorage.setItem('tricube_cookie_consent', JSON.stringify({ version: '1', choices: { essential: true, analytics: true, marketing: true } }))`.
  2. Reload `/`.
  3. Observe the consent banner fails to appear despite missing `timestamp`.

### Defect 6 — Low (Navigation & Link Completeness): Native anchor reload in banner and missing Privacy Policy links in modal and contact form
- **Files:** `src/components/ui/CookieConsentBanner.jsx` (line 88), `src/components/ui/CookieSettingsModal.jsx`, `src/pages/ContactPage.jsx` (lines 941–945)
- **Expected:** All internal navigation to `/privacy-policy` should use React Router `<Link>` (no full page reload), and both `CookieSettingsModal` and the Contact Form consent checkbox should link directly to `/privacy-policy`.
- **Actual:** Banner uses `<a href="/privacy-policy">` (causes full reload); `CookieSettingsModal` contains `0` links to `/privacy-policy`; `ContactPage` consent label mentions `"its privacy standards"` with no link to `/privacy-policy`.

### Defect 7 — High (Production Content): Draft `⚠` warning callouts, outdated year (`2025`), and inaccurate contact form claim in `PrivacyPolicyPage.jsx`
- **File:** `src/pages/PrivacyPolicyPage.jsx` (lines 8, 69–71, 75–89, 175–186)
- **Expected:** Production Privacy Policy should contain finalized entity/hosting/retention disclosures without draft warnings, reflect the current update date (`2026`), and accurately describe the client-side `mailto:` behavior of `ContactPage.jsx`.
- **Actual:** `LAST_UPDATED` displays `2 December 2025`; 5 yellow `⚠` draft warning boxes (`warningNotesCount: 5`) are publicly visible in Sections 1, 2, 7, and 8; Section 2 states `"We receive this information"` via form submission without clarifying that the form prepares a `mailto:` email client draft unless a backend endpoint is added.

---

## 6. Visual QA Screenshots (Artifacts)

Screenshots captured during headless Chrome execution (stored outside the workspace in the session artifacts directory so only `COOKIE_PRIVACY_QA_REPORT.md` is added to the repository):
- Desktop Banner (`1440×900`): `C:\Users\UNITED\.gemini\antigravity\brain\44d27837-d7d7-47ad-8623-bf90d10314c1\screenshots\qa_banner_desktop_1440.png`
- Desktop Cookie Settings Modal (`1440×900`): `C:\Users\UNITED\.gemini\antigravity\brain\44d27837-d7d7-47ad-8623-bf90d10314c1\screenshots\qa_modal_desktop_1440.png`
- Privacy Policy Page (`1440×900`): `C:\Users\UNITED\.gemini\antigravity\brain\44d27837-d7d7-47ad-8623-bf90d10314c1\screenshots\qa_privacy_policy_1440.png`
- Mobile Banner (`320×700`): `C:\Users\UNITED\.gemini\antigravity\brain\44d27837-d7d7-47ad-8623-bf90d10314c1\screenshots\qa_banner_mobile_320.png`
- Mobile Cookie Settings Modal (`320×700`): `C:\Users\UNITED\.gemini\antigravity\brain\44d27837-d7d7-47ad-8623-bf90d10314c1\screenshots\qa_modal_mobile_320.png`

---

## 7. Remaining Production Requirements

Before deploying the Cookie Consent and Privacy Policy features to production:

1. **Resolve Legal & Policy Placeholders (`PrivacyPolicyPage.jsx`):**
   - Confirm and insert registered legal entity name, registration details, and privacy contact/DPO designation in Section 1; remove the 5 yellow `⚠` draft `Note` boxes.
   - Document the hosting provider (e.g., Vercel) in Section 2 and define server-log & enquiry retention periods in Sections 2 and 8.
   - Align Section 2 wording with actual `mailto:` contact workflow (or update if a backend API/CRM is integrated).
   - Update `LAST_UPDATED` from `2 December 2025` to the actual publication date (`2 December 2026`).
   - Confirm GDPR/UK GDPR compliance wording if EU/UK visitors are targeted.
2. **Add Static Host SPA Rewrite Rules:**
   - Add `vercel.json` (or host-equivalent `_redirects` / `.htaccess`) rewriting `/privacy-policy`, `/about`, and `/contact` to `/index.html` so direct URL visits and page refreshes do not return `404` on static CDN deployments.
3. **Fix Identified Accessibility & UX Defects (Section 5):**
   - Fix `CookieSettingsModal` `Shift+Tab` trap from initial focus, add `white-space: nowrap` to the `ALWAYS ON` badge, and include a link to `/privacy-policy` inside the modal.
   - Remove auto-focus stealing and global `Escape`-to-reject from `CookieConsentBanner`; convert its `<a href="/privacy-policy">` to React Router `<Link to="/privacy-policy">`; compact mobile banner padding/copy height for `320px–375px`; preserve banner/focus cleanly if modal is cancelled.
   - Harden `loadConsent()` in `CookieConsentContext.jsx` to validate `typeof data.timestamp === 'number'` and `typeof data.choices === 'object'`.
   - Link the `ContactPage.jsx` privacy consent checkbox text directly to `/privacy-policy`.
4. **Future Analytics / Marketing Gate (When Added):**
   - Keep `analytics` and `marketing` scripts gated on `choices?.analytics === true` / `choices?.marketing === true` via `useCookieConsent()` when integrating Google Analytics, Meta Pixel, or similar tools, and bump `CONSENT_VERSION` (`'1'` → `'2'`) when material tracking categories change.
