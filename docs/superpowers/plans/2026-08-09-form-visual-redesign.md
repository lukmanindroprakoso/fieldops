# Job Request Intake Form Visual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the existing, functionally-complete Job Request Intake form into a split-panel, branded layout (navy brand panel + grouped form sections) matching the approved mockup, without changing any validation, submit, or navigation behavior.

**Architecture:** Presentation-layer-only changes across four files: new design tokens in `src/index.css`, a JSX/CSS restructure of `src/components/JobRequestForm.tsx` + `src/components/JobRequestForm.css` into a two-pane layout with grouped field sections, and a matching restyle of `src/components/ThankYouPage.tsx` (reusing `JobRequestForm.css` for its styles, consistent with the existing pattern where `App.tsx` imports both components eagerly so shared CSS always loads).

**Tech Stack:** Vite, React 19, TypeScript, plain CSS (no CSS framework). No test framework is present and none is introduced — verification is manual via dev server plus `tsc`/`eslint`.

**Spec:** `docs/superpowers/specs/2026-08-09-form-visual-redesign-design.md`

## Global Constraints

- No changes to form field set, validation rules (`src/lib/validateJobRequest.ts`), submit logic (`src/lib/submitJobRequest.ts`), or the `handleSubmit`/state logic in `JobRequestForm.tsx`. This plan touches only JSX structure/class names and CSS.
- Mobile breakpoint: **768px**. Below it, the brand panel collapses to a compact top banner (logo mark + wordmark + headline only — drop the supporting line, trust bullets, and footer stat) and the form pane stacks below at full width with a 1-column field grid.
- Desktop: brand panel is ~34% width, gradient `linear-gradient(160deg, var(--brand-navy-2), var(--brand-navy))`. Form pane fills the rest, white background.
- New tokens (light value = dark value for all except `--brand-bg`, added to both the light `:root` block and the dark `@media (prefers-color-scheme: dark)` block in `src/index.css`):
  - `--brand-navy: #1b3a6b`
  - `--brand-navy-2: #12233f`
  - `--brand-blue: #38bdf8`
  - `--brand-blue-ink: #08243f`
  - `--brand-bg: #f0f9ff` (light) / `#0b1220` (dark)
- Remove the leftover Vite-scaffold `#root` chrome (`width: 1126px`, `margin: 0 auto`, `text-align: center`, `border-inline: 1px solid var(--border)`) — it conflicts with the new full-bleed split layout. Keep `min-height: 100svh`, `display: flex`, `flex-direction: column`, `box-sizing: border-box`.
- Section labels ("Your Contact Info", "Job Details"): uppercase, letter-spaced, colored `var(--brand-blue)`.
- Submit button: full-width, `var(--brand-blue)` background, `var(--brand-blue-ink)` text, 8px border radius, label `Submit Request →`. Disabled/"Sending…" behavior unchanged.
- Error states keep using the existing `--danger`/`--danger-bg`/`--danger-border` tokens — only their layout position changes, not their color semantics.
- Thank-you page: centered white card (not a bare page) on `var(--brand-bg)`, with a circular checkmark badge (`var(--brand-blue)` background, `var(--brand-blue-ink)` checkmark) above the heading. Copy is unchanged.
- Language: English copy throughout (already the case; no new user-facing strings beyond what's specified below).
- No automated test framework introduced. Verification is `npx tsc --noEmit`, `npx eslint .`, and manual browser checks at desktop (~1280px) and mobile (~375px) widths.

---

### Task 1: Design tokens and scaffold cleanup

**Files:**
- Modify: `src/index.css`

**Interfaces:**
- Produces: five new CSS custom properties (`--brand-navy`, `--brand-navy-2`, `--brand-blue`, `--brand-blue-ink`, `--brand-bg`) available globally. Tasks 2 and 3 reference these by name in their CSS.

- [ ] **Step 1: Read the current file**

Read `src/index.css` in full before editing (needed because the exact current `:root` and dark-mode blocks must be matched precisely).

- [ ] **Step 2: Add the new tokens to the light `:root` block**

In the `:root` block, immediately after the existing `--danger-border: rgba(221, 51, 51, 0.4);` line, add:
```css
  --brand-navy: #1b3a6b;
  --brand-navy-2: #12233f;
  --brand-blue: #38bdf8;
  --brand-blue-ink: #08243f;
  --brand-bg: #f0f9ff;
```

- [ ] **Step 3: Add the new tokens to the dark-mode block**

In the `@media (prefers-color-scheme: dark) { :root { ... } }` block, immediately after the existing `--danger-border: rgba(255, 107, 107, 0.5);` line, add:
```css
    --brand-navy: #1b3a6b;
    --brand-navy-2: #12233f;
    --brand-blue: #38bdf8;
    --brand-blue-ink: #08243f;
    --brand-bg: #0b1220;
```

- [ ] **Step 4: Remove the scaffold `#root` chrome**

Find the `#root { ... }` block. It currently reads:
```css
#root {
  width: 1126px;
  max-width: 100%;
  margin: 0 auto;
  text-align: center;
  border-inline: 1px solid var(--border);
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}
```
Replace it with:
```css
#root {
  min-height: 100svh;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
}
```

- [ ] **Step 5: Type-check and lint**

Run: `npx tsc --noEmit` — expect no errors (CSS changes don't affect TS, but confirms nothing else broke).
Run: `npx eslint .` — expect no errors.

- [ ] **Step 6: Manually verify no regression**

Run `npm run dev`, visit `/`. The page will look visually broken/unstyled at this point (Tasks 2-3 haven't run yet) — that's expected. Confirm only that the page still renders without console errors and the app doesn't crash.

- [ ] **Step 7: Commit**

```bash
git add src/index.css
git commit -m "feat: add brand design tokens, remove scaffold root chrome"
```

---

### Task 2: Redesign JobRequestForm — split panel, grouped sections, mobile collapse

**Files:**
- Modify: `src/components/JobRequestForm.tsx`
- Modify: `src/components/JobRequestForm.css`

**Interfaces:**
- Consumes: `--brand-navy`, `--brand-navy-2`, `--brand-blue`, `--brand-blue-ink` from `src/index.css` (Task 1). All existing imports/state/handlers from the current `JobRequestForm.tsx` are unchanged — only the returned JSX and its class names change.
- Produces: no new exports — `JobRequestForm` remains the single named export consumed by `App.tsx` (unchanged, no edit needed there).

- [ ] **Step 1: Read both current files**

Read `src/components/JobRequestForm.tsx` and `src/components/JobRequestForm.css` in full before editing.

- [ ] **Step 2: Replace the JSX return in JobRequestForm.tsx**

Keep every line above the `return` statement (imports, constants, state, `updateField`, `handleSubmit`) exactly as-is. Replace only the `return (...)` block with:

```tsx
  return (
    <div className="job-request-page">
      <aside className="brand-panel">
        <div className="brand-panel-top">
          <div className="brand-logo">
            <span className="brand-logo-icon">🔧</span>
            FieldOps
          </div>
          <h1 className="brand-headline">
            Fast, reliable AC &amp; plumbing service — dispatched today.
          </h1>
          <p className="brand-subtext">
            Tell us what's going on and where you're located. A licensed technician will
            confirm a time within minutes.
          </p>
          <ul className="brand-trust-list">
            <li>
              <span className="brand-trust-icon">✅</span> Licensed &amp; insured technicians
            </li>
            <li>
              <span className="brand-trust-icon">⚡</span> Same-day &amp; emergency slots
              available
            </li>
            <li>
              <span className="brand-trust-icon">📍</span> Live technician tracking &amp; ETA
              texts
            </li>
          </ul>
        </div>
        <div className="brand-panel-footer">
          ★★★★★ 4.9 out of 5 · 312 completed jobs this month
        </div>
      </aside>

      <div className="form-pane">
        <form className="job-request-form" onSubmit={handleSubmit} noValidate>
          <h2 className="form-title">Request a Service</h2>
          <p className="form-subtitle">Fields marked * are required</p>

          {submitError && (
            <div className="form-banner form-banner-error" role="alert">
              {submitError}
            </div>
          )}

          <div className="form-section">
            <div className="form-section-label">Your Contact Info</div>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="name">Name *</label>
                <input
                  id="name"
                  type="text"
                  value={values.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="form-field">
                <label htmlFor="phone">Phone *</label>
                <input
                  id="phone"
                  type="tel"
                  value={values.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                />
                {errors.phone && <span className="field-error">{errors.phone}</span>}
              </div>

              <div className="form-field form-field-wide">
                <label htmlFor="email">Email *</label>
                <input
                  id="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="form-field form-field-wide">
                <label htmlFor="address">Address *</label>
                <textarea
                  id="address"
                  value={values.address}
                  onChange={(e) => updateField('address', e.target.value)}
                />
                {errors.address && <span className="field-error">{errors.address}</span>}
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-label">Job Details</div>
            <div className="form-grid">
              <div className="form-field">
                <label htmlFor="serviceType">Service Type *</label>
                <select
                  id="serviceType"
                  value={values.serviceType}
                  onChange={(e) => updateField('serviceType', e.target.value)}
                >
                  <option value="">Select service type</option>
                  {SERVICE_TYPE_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.serviceType && (
                  <span className="field-error">{errors.serviceType}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="urgency">Urgency *</label>
                <select
                  id="urgency"
                  value={values.urgency}
                  onChange={(e) => updateField('urgency', e.target.value)}
                >
                  <option value="">Select urgency</option>
                  {URGENCY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                {errors.urgency && <span className="field-error">{errors.urgency}</span>}
              </div>

              <div className="form-field form-field-wide">
                <label htmlFor="description">Describe the issue *</label>
                <textarea
                  id="description"
                  value={values.description}
                  onChange={(e) => updateField('description', e.target.value)}
                />
                {errors.description && (
                  <span className="field-error">{errors.description}</span>
                )}
              </div>
            </div>
          </div>

          <button type="submit" className="submit-button" disabled={submitting}>
            {submitting ? 'Sending…' : 'Submit Request →'}
          </button>
        </form>
      </div>
    </div>
  )
```

- [ ] **Step 3: Replace JobRequestForm.css entirely**

Replace the full contents of `src/components/JobRequestForm.css` with:

```css
.job-request-page {
  display: flex;
  min-height: 100vh;
  flex: 1;
}

.brand-panel {
  width: 34%;
  min-width: 280px;
  background: linear-gradient(160deg, var(--brand-navy-2), var(--brand-navy));
  color: #fff;
  padding: 36px 28px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;
}

.brand-logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: var(--sans);
  font-weight: 700;
  font-size: 20px;
  margin-bottom: 28px;
}

.brand-logo-icon {
  width: 28px;
  height: 28px;
  background: var(--brand-blue);
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
}

.brand-headline {
  font-family: var(--heading);
  font-size: 22px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: normal;
  color: #fff;
  margin: 0 0 14px;
}

.brand-subtext {
  opacity: 0.8;
  font-size: 14px;
  line-height: 1.6;
  margin: 0;
}

.brand-trust-list {
  list-style: none;
  margin: 32px 0 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
  font-size: 13px;
}

.brand-trust-list li {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}

.brand-panel-footer {
  font-size: 13px;
  opacity: 0.75;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  padding-top: 16px;
  margin-top: 24px;
}

.form-pane {
  flex: 1;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  box-sizing: border-box;
}

.job-request-form {
  width: 100%;
  max-width: 640px;
  text-align: left;
}

.form-title {
  font-family: var(--heading);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: normal;
  color: var(--brand-navy);
  margin: 0 0 4px;
}

.form-subtitle {
  font-size: 14px;
  color: var(--text);
  margin: 0 0 24px;
}

.form-section {
  margin-bottom: 20px;
}

.form-section-label {
  font-family: var(--sans);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--brand-blue);
  margin-bottom: 10px;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.form-field-wide {
  grid-column: span 2;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.form-field label {
  font-family: var(--sans);
  font-size: 13px;
  font-weight: 600;
  color: var(--brand-navy);
}

.form-field input,
.form-field select,
.form-field textarea {
  font: inherit;
  padding: 9px 11px;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--bg);
  color: var(--text-h);
}

.form-field textarea {
  min-height: 80px;
  resize: vertical;
}

.field-error {
  color: var(--danger);
  font-size: 13px;
}

.form-banner {
  padding: 10px 12px;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 15px;
}

.form-banner-error {
  background: var(--danger-bg);
  border: 1px solid var(--danger-border);
  color: var(--danger);
}

.submit-button {
  font: inherit;
  font-weight: 700;
  width: 100%;
  padding: 13px;
  border: none;
  border-radius: 8px;
  background: var(--brand-blue);
  color: var(--brand-blue-ink);
  cursor: pointer;
  margin-top: 4px;
}

.submit-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.thank-you-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--brand-bg);
  padding: 20px;
  box-sizing: border-box;
}

.thank-you-card {
  background: #fff;
  border-radius: 12px;
  box-shadow: var(--shadow);
  padding: 48px 40px;
  text-align: center;
  max-width: 420px;
  width: 100%;
}

.thank-you-badge {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--brand-blue);
  color: var(--brand-blue-ink);
  font-size: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
}

@media (max-width: 768px) {
  .job-request-page {
    flex-direction: column;
    min-height: 0;
  }

  .brand-panel {
    width: 100%;
    min-width: 0;
    padding: 20px 24px;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
  }

  .brand-panel-top {
    width: 100%;
  }

  .brand-logo {
    margin-bottom: 8px;
    font-size: 18px;
  }

  .brand-headline {
    font-size: 17px;
    margin: 0;
  }

  .brand-subtext,
  .brand-trust-list,
  .brand-panel-footer {
    display: none;
  }

  .form-pane {
    padding: 24px 16px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-field-wide {
    grid-column: span 1;
  }
}
```

Note: `.thank-you-page` and `.thank-you-card`/`.thank-you-badge` rules are included here even though Task 3 is what uses them — this keeps all of `JobRequestForm.css` (the single stylesheet both components share, per the existing pattern) in one place after this task, so Task 3 only needs to touch `ThankYouPage.tsx`, not this CSS file again.

- [ ] **Step 4: Type-check and lint**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npx eslint .` — expect no errors.

- [ ] **Step 5: Manually verify at desktop width**

Run `npm run dev`, visit `/` with the browser window at roughly 1280px wide. Confirm: navy gradient panel on the left with logo, headline, subtext, three trust bullets, and the footer stat; white form pane on the right with "Request a Service" heading, "Your Contact Info" and "Job Details" section labels in blue, a 2-column field grid, and a full-width blue "Submit Request →" button.

- [ ] **Step 6: Manually verify at mobile width**

Resize the browser (or use devtools device toolbar) to ~375px wide. Confirm: the brand panel collapses to a short top banner showing only the logo and headline (no subtext, bullets, or footer stat), and the form below it stacks in a single column.

- [ ] **Step 7: Manually verify validation/error states still work**

Submit the form empty — confirm inline errors appear under each field within the new grid layout, still legible and correctly positioned. Temporarily break the webhook (see Task 4 for the precise method, or simply submit once and observe the current real webhook behavior) to confirm the error banner still renders above the form heading and looks correct in the new layout.

- [ ] **Step 8: Commit**

```bash
git add src/components/JobRequestForm.tsx src/components/JobRequestForm.css
git commit -m "feat: redesign job request form as branded split-panel layout"
```

---

### Task 3: Restyle ThankYouPage to match

**Files:**
- Modify: `src/components/ThankYouPage.tsx`

**Interfaces:**
- Consumes: `.thank-you-page`, `.thank-you-card`, `.thank-you-badge` CSS classes already added to `src/components/JobRequestForm.css` in Task 2 (that stylesheet is already imported by `JobRequestForm.tsx`, and both components are eagerly imported by `App.tsx`, so the styles are available regardless of route — same pattern as the original plan).
- Produces: no new exports — `ThankYouPage` remains the single named export consumed by `App.tsx` (unchanged, no edit needed there).

- [ ] **Step 1: Read the current file**

Read `src/components/ThankYouPage.tsx` in full before editing.

- [ ] **Step 2: Replace its contents**

```tsx
import { Link } from 'react-router-dom'

export function ThankYouPage() {
  return (
    <div className="thank-you-page">
      <div className="thank-you-card">
        <div className="thank-you-badge">✓</div>
        <h1 className="form-title">Request Received</h1>
        <p>We'll text you shortly to confirm a time.</p>
        <p style={{ marginTop: '20px' }}>
          <Link to="/">Back to home</Link>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Type-check and lint**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npx eslint .` — expect no errors.

- [ ] **Step 4: Manually verify**

Run `npm run dev`, visit `/thank-you` directly. Confirm: a centered white card on a light blue background, with a blue circular checkmark badge, "Request Received" heading in navy, the confirmation text, and a working "Back to home" link. Check both desktop and mobile widths — the card should stay centered and readable at both.

- [ ] **Step 5: Commit**

```bash
git add src/components/ThankYouPage.tsx
git commit -m "feat: restyle thank-you page to match branded layout"
```

---

### Task 4: Full regression pass

**Files:** none (verification only)

- [ ] **Step 1: Full type-check and lint**

Run: `npx tsc --noEmit` — expect no errors anywhere in the project.
Run: `npx eslint .` — expect no errors anywhere in the project.

- [ ] **Step 2: Verify functional behavior is unchanged (desktop width)**

Run `npm run dev`. At ~1280px width:
- Submit the form completely empty. Confirm inline errors appear under all 7 fields and no network request fires (check the Network tab).
- Fill all fields with valid values and submit. Confirm either: (a) if the n8n webhook is reachable and armed, navigation to `/thank-you` occurs and the restyled confirmation renders; or (b) if not (the known CORS/test-webhook-armed issue from the previous plan), the error banner appears above the form heading, styled correctly, with all typed values preserved in their fields.

- [ ] **Step 3: Verify functional behavior is unchanged (mobile width)**

Resize to ~375px and repeat the empty-submit check from Step 2. Confirm inline errors still render correctly in the single-column mobile layout.

- [ ] **Step 4: Verify dark mode renders sensibly**

If your browser/OS supports toggling `prefers-color-scheme`, switch to dark and reload `/` and `/thank-you`. Confirm text remains legible (the brand panel and button stay on their fixed brand colors by design; only the page-level backgrounds/text such as `--brand-bg`, `--text`, `--text-h` should shift).

- [ ] **Step 5: Final commit check**

Run: `git status` — if clean, no commit needed (this task is verification-only). If anything is dirty from manual testing (e.g. a temporarily-edited webhook URL), revert it and confirm `git status` is clean again before finishing.
