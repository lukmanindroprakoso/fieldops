# Job Request Intake Form — Visual Redesign

**Date:** 2026-08-09
**Status:** Approved

## Purpose

The existing Job Request Intake form (`docs/superpowers/specs/2026-08-08-job-request-intake-form-design.md`) is functionally complete but visually reads as a bare, unstyled scaffold — a single-column list of plain inputs on a blank page. This spec redesigns its presentation so it reads as a real business service-request form, without touching validation rules, submit/error behavior, or the webhook contract.

This is a presentation-layer-only change. No fields are added or removed, no validation logic changes, no submit/error/navigation behavior changes.

## Visual Direction (approved via mockup review)

**Desktop layout:** a two-pane split screen.
- **Left pane (brand panel, ~34% width):** navy gradient background (`linear-gradient(160deg, var(--brand-navy-2), var(--brand-navy))`), containing:
  - Logo mark: a small rounded-square icon (🔧 emoji is fine, no image asset needed) + "FieldOps" wordmark
  - Headline: "Fast, reliable AC & plumbing service — dispatched today."
  - Supporting line: "Tell us what's going on and where you're located. A licensed technician will confirm a time within minutes."
  - Three trust bullets with a leading icon/emoji each: licensed & insured technicians; same-day & emergency slots available; live technician tracking & ETA texts
  - Footer stat, visually separated by a subtle top border: "★★★★★ 4.9 out of 5 · 312 completed jobs this month" (static demo copy, not wired to real data)
- **Right pane (form):** white background, fills remaining width, generous padding (36px vertical, 40px horizontal on desktop)

**Mobile (below 768px):** the brand panel collapses to a compact top banner — logo mark + wordmark and the headline only. The supporting line, trust bullets, and footer stat are dropped at this breakpoint to keep the form reachable without excess scrolling. The form area stacks below, full width, 1-column field grid.

**Form structure:**
- Heading: "Request a Service" (navy, bold) with a small helper line beneath: "Fields marked * are required"
- Fields grouped under two uppercase, letter-spaced, sky-blue mini-section labels:
  - **"Your Contact Info"**: Name, Phone, Email, Address
  - **"Job Details"**: Service Type, Urgency, Description
- Each field label gets a trailing `*` (visual only — required-ness itself is unchanged, still enforced by the existing `validateJobRequest`)
- Desktop: 2-column CSS grid per section (Name/Phone side by side, Email/Address each full-width via `grid-column: span 2`; Service Type/Urgency side by side, Description full-width). Mobile: 1 column, natural stacking order.
- Submit button: full-width, sky-blue background, dark-navy label text, rounded corners (8px), label "Submit Request →"; disabled/"Sending…" state behavior is unchanged from the current implementation, just restyled to match.

**Thank-you page:** restyled to match — centered card (not a bare page) on the light brand background (`--primary-bg`-equivalent, see new tokens below), with a checkmark badge above the heading, navy heading text, and the existing "Back to home" link restyled as a text link in the new blue accent color. Copy is unchanged: "Request Received" / "We'll text you shortly to confirm a time." / "Back to home".

**Error/validation states:** unchanged in behavior and unchanged in color semantics (still `--danger`/`--danger-bg`/`--danger-border`), just re-laid-out to sit correctly within the new grouped-section grid (inline error text below its field, banner above the heading).

## New Design Tokens

Add to `src/index.css`, following the existing token pattern (defined in `:root`, overridden in the `@media (prefers-color-scheme: dark)` block):

| Token | Light value | Dark value | Use |
|---|---|---|---|
| `--brand-navy` | `#1b3a6b` | `#1b3a6b` (unchanged — panel stays dark in both modes, it's a fixed brand color, not a themed surface) | Gradient end / solid navy text on light backgrounds |
| `--brand-navy-2` | `#12233f` | `#12233f` | Gradient start (darker navy) |
| `--brand-blue` | `#38bdf8` | `#38bdf8` | CTA button background, section label color, logo icon background |
| `--brand-blue-ink` | `#08243f` | `#08243f` | Text color on top of `--brand-blue` (button label) |
| `--brand-bg` | `#f0f9ff` | `#0b1220` | Page/thank-you-page background behind the white form card |

Rationale for not dark-mode-varying the navy/blue brand colors themselves: they are fixed brand identity colors used on a colored surface (the panel, the button), not text-on-page colors — the existing `--accent`/`--danger` pattern only varies tokens that sit directly on the page's `--bg`. `--brand-bg` does vary because it *is* a page-level background.

## File Changes

- **Modify `src/index.css`**: add the five new tokens above (light + dark). Also remove the leftover Vite-scaffold layout chrome that no longer fits a full-bleed split layout: the `#root` block's `width: 1126px`, `border-inline: 1px solid var(--border)`, and `text-align: center` (these were flagged as dead scaffold remnants in the prior plan's final review and now actively conflict with a full-width split-panel design). Keep `min-height: 100svh` and `display: flex; flex-direction: column;` if still needed for page structure — verify against the new layout during implementation.
- **Modify `src/components/JobRequestForm.tsx`**: restructure JSX into the brand-panel + form-pane layout, add the two section-label headings, adjust grid wrapper markup. No changes to state, handlers, validation calls, or the submit/error logic.
- **Modify `src/components/JobRequestForm.css`**: full rewrite of layout rules (split panel, grid, section labels, button restyle, mobile breakpoint at 768px). Error-state rules (`.field-error`, `.form-banner-error`) keep using `--danger` tokens, just repositioned as needed.
- **Modify `src/components/ThankYouPage.tsx`**: add the checkmark badge markup and wrap content in a card container.
- **Modify or create a stylesheet for the thank-you page**: reuse `JobRequestForm.css` (already imported by the form; thank-you page currently has no dedicated import) — add `.thank-you-page` card styling there, or split into its own file if `JobRequestForm.css` grows unwieldy. Implementer's call during planning; either is fine as long as the thank-you page's styles are actually loaded (App.tsx imports both components eagerly, so either file loads regardless of route, per the existing pattern established in the prior plan).

## Testing

No automated test framework exists in this project (per the original spec) and none is introduced here. Verification is manual:
- Visual check in a browser at desktop width (~1280px) and mobile width (~375px) confirming the layout matches the approved mockup and collapses correctly at the 768px breakpoint.
- Functional regression check: submit with empty fields still shows inline errors in the new layout; a failed submit still shows the banner and preserves values; a successful submit still navigates to `/thank-you` and renders the restyled confirmation. (These behaviors are unchanged — this is a check that restyling didn't break them, not new behavior to verify.)
- `npx tsc --noEmit` and `npx eslint .` both clean.

## Out of Scope

- Any change to form fields, validation rules, or submit/error/navigation logic.
- The n8n webhook/CORS operational issue (tracked separately, not a code change).
- A real logo image asset (emoji icon is acceptable for this pass).
- Real review/rating data (the "4.9 out of 5 · 312 jobs" line is static demo copy).
- Any of the previously-deferred minor findings from the last plan's final review (no catch-all route, no double-submit guard, accessibility ARIA wiring, autoComplete attributes) — those remain tracked separately and are not addressed by this visual pass unless explicitly folded in during implementation review.
