# Job Request Intake Form — Design

**Date:** 2026-08-08
**Status:** Approved

## Purpose

Build the customer-facing "Job Request Intake" form for the FieldOps portfolio demo (Flow 1 in `project-documentation.md`). The form collects a service request and POSTs it to the n8n webhook that triggers the dispatch automation:

```
https://n8n.paistudio.co/form-test/dce8db5f-f06c-4fe6-b834-f67f29241340
```

This spec covers only the front-end intake step. The n8n workflow itself, skill matching, WhatsApp confirmation, and calendar sync are out of scope.

## Architecture

- Add `react-router-dom` (v7) as a new dependency.
- `src/App.tsx` becomes a route shell with two routes:
  - `/` — the intake form
  - `/thank-you` — static confirmation page
- New component: `src/components/JobRequestForm.tsx` — owns form state, client-side validation, and submit handling.
- New helper: `src/lib/submitJobRequest.ts` — wraps the `fetch` POST to the n8n webhook, returns a typed result (`{ ok: true }` | `{ ok: false, message: string }`).
- New component: `src/components/ThankYouPage.tsx` — static confirmation content with a link back to `/`.

The existing placeholder scaffold content (Vite/React starter markup in `App.tsx`, `App.css`) is replaced — nothing there is project-specific.

## Fields

| Field        | Input type | Required | Notes                                                                                   |
| ------------ | ---------- | -------- | --------------------------------------------------------------------------------------- |
| Name         | text       | yes      |                                                                                         |
| Phone        | tel        | yes      | Validated against a general international phone pattern (E.164-ish: optional leading `+`, 8–15 digits, spaces/dashes/parens allowed) |
| Email        | email      | yes      | Native `type="email"` browser validation                                                |
| Address      | textarea   | yes      |                                                                                         |
| Service Type | select     | yes      | Options: Installation, Repair, Maintenance, Emergency                                   |
| Description  | textarea   | yes      | Free text describing the issue/request                                                  |
| Urgency      | select     | yes      | Options: Emergency, Normal, Scheduled                                                   |

All fields are required. Validation runs on submit (not on every keystroke) and shows inline error text under each invalid field.

## Submit Flow

1. On submit, run client-side validation (required fields + international phone format). If invalid, block the request and show inline field errors — no network call is made.
2. If valid: disable the submit button, show a "Sending…" label, and POST JSON to the n8n webhook URL.
3. Request body:
   ```json
   {
     "name": "",
     "phone": "",
     "email": "",
     "address": "",
     "serviceType": "",
     "description": "",
     "urgency": ""
   }
   ```
4. On HTTP success (2xx response): navigate to `/thank-you`.
5. On failure (network error or non-2xx): show an inline error banner above the form ("Something went wrong — please try again.") and re-enable the submit button. Entered field values are preserved (form state is not cleared) so the user can retry without retyping.

## Thank-You Page

Static content at `/thank-you`:

- Confirmation message: "Request received — we'll text you shortly to confirm a time."
- A link back to `/`.

If a user navigates to `/thank-you` directly (not via a successful submit), it still renders — no gating logic. This is acceptable for a portfolio demo.

## Styling

Plain, functional styling reusing the existing CSS custom properties already defined in `src/index.css` (`--text`, `--text-h`, `--bg`, `--border`, `--accent`, `--code-bg`, `--sans`, `--mono`). Single-column stacked layout, labeled fields, no additional design system work in this pass. Visual polish/branding is deferred to a later iteration.

## Testing

- Manual verification: fill and submit the form against the real n8n webhook URL, confirm a 2xx response navigates to `/thank-you`.
- Manual verification: submit with fields empty → inline validation errors appear, no network request fires (verify via browser devtools network tab).
- Manual verification: temporarily point the fetch at an invalid URL (or simulate offline) → error banner appears, form data is preserved, button re-enables.
- No automated test framework is present in this scaffold; this spec does not introduce one. Automated tests are out of scope.

## Out of Scope

- The n8n workflow/automation logic behind the webhook.
- Backend customer/job/technician data model (Jobs, Customers, Technicians tables from the doc).
- WhatsApp/email confirmation delivery, calendar sync, invoicing.
- Design system / branding polish.
- Authentication or spam protection (e.g. CAPTCHA, rate limiting) on the form.
