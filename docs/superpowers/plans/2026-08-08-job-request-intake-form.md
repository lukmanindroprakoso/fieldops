# Job Request Intake Form Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the public-facing Job Request Intake form (Flow 1 of the FieldOps portfolio demo) that collects a service request and POSTs it to the n8n webhook, then routes to a thank-you page.

**Architecture:** A two-route React app (`/` form, `/thank-you` confirmation) using `react-router-dom`. Form state, validation, and submit logic live in `JobRequestForm.tsx`; validation and webhook-submission logic are extracted into small pure/async helper modules under `src/lib/` so they can be reasoned about and reused independently of the component.

**Tech Stack:** Vite, React 19, TypeScript, `react-router-dom` v7. No test framework is present in this scaffold and none is introduced (per spec) — verification is manual via the dev server and TypeScript's compiler.

**Spec:** `docs/superpowers/specs/2026-08-08-job-request-intake-form-design.md`

## Global Constraints

- Webhook URL (exact, do not alter): `https://n8n.paistudio.co/form-test/dce8db5f-f06c-4fe6-b834-f67f29241340`
- All 7 fields are required: name, phone, email, address, serviceType, description, urgency.
- Phone validation: optional leading `+`, spaces/dashes/parens allowed as separators, 8–15 digits total (count digits only, ignore separators).
- Service Type options: Installation, Repair, Maintenance, Emergency.
- Urgency options: Emergency, Normal, Scheduled.
- On submit success (2xx): navigate to `/thank-you`. On failure (network error or non-2xx): show inline banner "Something went wrong — please try again." and preserve entered field values.
- Validation runs on submit only (not per-keystroke); errors render inline under each invalid field.
- No automated test framework is introduced. Verification is manual (dev server + browser) plus `tsc` type-checking.
- Language: English copy throughout.
- Styling: plain/functional, reuse existing CSS custom properties from `src/index.css` (`--text`, `--text-h`, `--bg`, `--border`, `--accent`, `--code-bg`, `--sans`, `--mono`). No new design system.

---

### Task 1: Routing shell — install react-router-dom and wire up `/` and `/thank-you`

**Files:**
- Modify: `package.json` (add dependency)
- Modify: `src/main.tsx` (wrap app in `BrowserRouter`)
- Modify: `src/App.tsx` (replace scaffold content with `<Routes>`)
- Delete content of: `src/App.css` (scaffold-specific styles no longer apply — replaced with an empty file for now; Task 5 adds real styles)
- Create (placeholder, filled in later tasks): `src/components/JobRequestForm.tsx`, `src/components/ThankYouPage.tsx`

**Interfaces:**
- Produces: two route components rendered by `App.tsx` — `<JobRequestForm />` at `/`, `<ThankYouPage />` at `/thank-you`. Later tasks fill in their real implementations; this task only needs them to render *something* so routing can be verified.

- [ ] **Step 1: Install react-router-dom**

Run: `npm install react-router-dom@^7`

- [ ] **Step 2: Create placeholder components**

`src/components/JobRequestForm.tsx`:
```tsx
export function JobRequestForm() {
  return <div>Job request form placeholder</div>
}
```

`src/components/ThankYouPage.tsx`:
```tsx
export function ThankYouPage() {
  return <div>Thank you placeholder</div>
}
```

- [ ] **Step 3: Wrap the app in BrowserRouter**

Read `src/main.tsx` first, then replace its render call so the tree is wrapped in `BrowserRouter`:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

- [ ] **Step 4: Replace App.tsx with the route table**

```tsx
import { Routes, Route } from 'react-router-dom'
import { JobRequestForm } from './components/JobRequestForm'
import { ThankYouPage } from './components/ThankYouPage'
import './App.css'

function App() {
  return (
    <Routes>
      <Route path="/" element={<JobRequestForm />} />
      <Route path="/thank-you" element={<ThankYouPage />} />
    </Routes>
  )
}

export default App
```

- [ ] **Step 5: Empty out App.css**

Replace the contents of `src/App.css` with an empty file (real styles land in Task 5):
```css
```

- [ ] **Step 6: Verify it builds and routes work**

Run: `npm run dev`
In the browser: visit `/` → see "Job request form placeholder". Visit `/thank-you` → see "Thank you placeholder". Confirm no console errors.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json src/main.tsx src/App.tsx src/App.css src/components/JobRequestForm.tsx src/components/ThankYouPage.tsx
git commit -m "feat: add routing shell for job request intake form"
```

---

### Task 2: Validation helper

**Files:**
- Create: `src/lib/validateJobRequest.ts`

**Interfaces:**
- Consumes: nothing (pure module).
- Produces:
  - `type JobRequestFormValues = { name: string; phone: string; email: string; address: string; serviceType: string; description: string; urgency: string }`
  - `type JobRequestFormErrors = Partial<Record<keyof JobRequestFormValues, string>>`
  - `function validateJobRequest(values: JobRequestFormValues): JobRequestFormErrors`
  - Task 3 and Task 4 import `JobRequestFormValues` from this module (it is the canonical source of the type).

- [ ] **Step 1: Write the validation module**

```ts
export type JobRequestFormValues = {
  name: string
  phone: string
  email: string
  address: string
  serviceType: string
  description: string
  urgency: string
}

export type JobRequestFormErrors = Partial<Record<keyof JobRequestFormValues, string>>

const PHONE_ALLOWED_CHARS = /^[0-9+()\-\s]+$/

export function validateJobRequest(values: JobRequestFormValues): JobRequestFormErrors {
  const errors: JobRequestFormErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Name is required.'
  }

  const phone = values.phone.trim()
  if (!phone) {
    errors.phone = 'Phone number is required.'
  } else if (!PHONE_ALLOWED_CHARS.test(phone)) {
    errors.phone = 'Phone number can only contain digits, spaces, +, -, and ().'
  } else {
    const digitCount = phone.replace(/\D/g, '').length
    if (digitCount < 8 || digitCount > 15) {
      errors.phone = 'Enter a valid phone number (8-15 digits).'
    }
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required.'
  }

  if (!values.address.trim()) {
    errors.address = 'Address is required.'
  }

  if (!values.serviceType) {
    errors.serviceType = 'Select a service type.'
  }

  if (!values.description.trim()) {
    errors.description = 'Description is required.'
  }

  if (!values.urgency) {
    errors.urgency = 'Select an urgency level.'
  }

  return errors
}
```

- [ ] **Step 2: Manually verify with a scratch check**

Since no test framework is present, verify types and logic compile correctly:
Run: `npx tsc --noEmit`
Expected: no errors related to `src/lib/validateJobRequest.ts`.

Then temporarily add this snippet at the bottom of the file, run `npx tsx src/lib/validateJobRequest.ts` (or paste into a Node REPL via `node --experimental-strip-types` if available) to eyeball behavior, and then **remove it again**:
```ts
// scratch check — remove before committing
console.log(validateJobRequest({ name: '', phone: '123', email: '', address: '', serviceType: '', description: '', urgency: '' }))
// expect errors for every field, phone message about 8-15 digits
console.log(validateJobRequest({ name: 'A', phone: '+62 812-3456-7890', email: 'a@b.com', address: 'X', serviceType: 'Repair', description: 'desc', urgency: 'Normal' }))
// expect {} (no errors)
```

- [ ] **Step 3: Remove the scratch check, confirm file is clean**

Re-read the file to confirm only the exported types/function remain, no leftover `console.log`.

- [ ] **Step 4: Commit**

```bash
git add src/lib/validateJobRequest.ts
git commit -m "feat: add job request validation helper"
```

---

### Task 3: Webhook submission helper

**Files:**
- Create: `src/lib/submitJobRequest.ts`

**Interfaces:**
- Consumes: `JobRequestFormValues` from `src/lib/validateJobRequest.ts`.
- Produces:
  - `type SubmitResult = { ok: true } | { ok: false; message: string }`
  - `function submitJobRequest(values: JobRequestFormValues): Promise<SubmitResult>`
  - Task 4 calls this function directly on form submit.

- [ ] **Step 1: Write the submission helper**

```ts
import type { JobRequestFormValues } from './validateJobRequest'

const WEBHOOK_URL = 'https://n8n.paistudio.co/form-test/dce8db5f-f06c-4fe6-b834-f67f29241340'

export type SubmitResult = { ok: true } | { ok: false; message: string }

const GENERIC_ERROR_MESSAGE = 'Something went wrong — please try again.'

export async function submitJobRequest(values: JobRequestFormValues): Promise<SubmitResult> {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })

    if (!response.ok) {
      return { ok: false, message: GENERIC_ERROR_MESSAGE }
    }

    return { ok: true }
  } catch {
    return { ok: false, message: GENERIC_ERROR_MESSAGE }
  }
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors related to `src/lib/submitJobRequest.ts`.

- [ ] **Step 3: Commit**

```bash
git add src/lib/submitJobRequest.ts
git commit -m "feat: add n8n webhook submission helper"
```

---

### Task 4: JobRequestForm component

**Files:**
- Modify: `src/components/JobRequestForm.tsx` (replace placeholder from Task 1)

**Interfaces:**
- Consumes:
  - `validateJobRequest`, `JobRequestFormValues`, `JobRequestFormErrors` from `src/lib/validateJobRequest.ts`
  - `submitJobRequest` from `src/lib/submitJobRequest.ts`
  - `useNavigate` from `react-router-dom`
- Produces: default-exported-by-name `JobRequestForm` component (named export, matches Task 1's `import { JobRequestForm } from './components/JobRequestForm'`), rendered at `/`.

- [ ] **Step 1: Write the form component**

```tsx
import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  validateJobRequest,
  type JobRequestFormValues,
  type JobRequestFormErrors,
} from '../lib/validateJobRequest'
import { submitJobRequest } from '../lib/submitJobRequest'

const SERVICE_TYPE_OPTIONS = ['Installation', 'Repair', 'Maintenance', 'Emergency']
const URGENCY_OPTIONS = ['Emergency', 'Normal', 'Scheduled']

const EMPTY_VALUES: JobRequestFormValues = {
  name: '',
  phone: '',
  email: '',
  address: '',
  serviceType: '',
  description: '',
  urgency: '',
}

export function JobRequestForm() {
  const navigate = useNavigate()
  const [values, setValues] = useState<JobRequestFormValues>(EMPTY_VALUES)
  const [errors, setErrors] = useState<JobRequestFormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  function updateField<K extends keyof JobRequestFormValues>(field: K, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitError(null)

    const validationErrors = validateJobRequest(values)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    setSubmitting(true)
    const result = await submitJobRequest(values)
    setSubmitting(false)

    if (result.ok) {
      navigate('/thank-you')
    } else {
      setSubmitError(result.message)
    }
  }

  return (
    <form className="job-request-form" onSubmit={handleSubmit} noValidate>
      <h1>Request a Service</h1>

      {submitError && (
        <div className="form-banner form-banner-error" role="alert">
          {submitError}
        </div>
      )}

      <div className="form-field">
        <label htmlFor="name">Name</label>
        <input
          id="name"
          type="text"
          value={values.name}
          onChange={(e) => updateField('name', e.target.value)}
        />
        {errors.name && <span className="field-error">{errors.name}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="phone">Phone</label>
        <input
          id="phone"
          type="tel"
          value={values.phone}
          onChange={(e) => updateField('phone', e.target.value)}
        />
        {errors.phone && <span className="field-error">{errors.phone}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
        />
        {errors.email && <span className="field-error">{errors.email}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="address">Address</label>
        <textarea
          id="address"
          value={values.address}
          onChange={(e) => updateField('address', e.target.value)}
        />
        {errors.address && <span className="field-error">{errors.address}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="serviceType">Service Type</label>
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
        {errors.serviceType && <span className="field-error">{errors.serviceType}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          value={values.description}
          onChange={(e) => updateField('description', e.target.value)}
        />
        {errors.description && <span className="field-error">{errors.description}</span>}
      </div>

      <div className="form-field">
        <label htmlFor="urgency">Urgency</label>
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

      <button type="submit" disabled={submitting}>
        {submitting ? 'Sending…' : 'Submit Request'}
      </button>
    </form>
  )
}
```

- [ ] **Step 2: Type-check**

Run: `npx tsc --noEmit`
Expected: no errors related to `src/components/JobRequestForm.tsx`.

- [ ] **Step 3: Manually verify empty-submit validation**

Run: `npm run dev`, visit `/`, click "Submit Request" with everything empty.
Expected: inline error text appears under every field, no network request fires (check the Network tab in devtools — no request to `n8n.paistudio.co`).

- [ ] **Step 4: Manually verify phone format validation**

Fill all fields, set phone to `abc`.
Expected: error under phone field ("can only contain digits..."); other fields with valid values show no error.
Set phone to `+62 812-3456-7890` and resubmit with all other fields valid.
Expected: no phone error (this step will actually attempt a network call — see Task 6 for full end-to-end verification; it's fine if it fails here since the real webhook check happens in Task 6).

- [ ] **Step 5: Commit**

```bash
git add src/components/JobRequestForm.tsx
git commit -m "feat: implement job request form with validation and submit handling"
```

---

### Task 5: ThankYouPage component and styling

**Files:**
- Modify: `src/components/ThankYouPage.tsx` (replace placeholder from Task 1)
- Create: `src/components/JobRequestForm.css`
- Modify: `src/components/JobRequestForm.tsx` (import the new stylesheet)

**Interfaces:**
- Produces: `ThankYouPage` named export (already wired into `App.tsx` routing from Task 1 — no changes needed there).

- [ ] **Step 1: Write the ThankYouPage component**

```tsx
import { Link } from 'react-router-dom'

export function ThankYouPage() {
  return (
    <div className="thank-you-page">
      <h1>Request Received</h1>
      <p>We'll text you shortly to confirm a time.</p>
      <Link to="/">Back to home</Link>
    </div>
  )
}
```

- [ ] **Step 2: Write functional styling reusing existing CSS tokens**

`src/components/JobRequestForm.css`:
```css
.job-request-form,
.thank-you-page {
  max-width: 480px;
  margin: 40px auto;
  padding: 0 20px;
  text-align: left;
}

.thank-you-page {
  text-align: center;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 16px;
}

.form-field label {
  font-family: var(--sans);
  font-weight: 500;
  color: var(--text-h);
}

.form-field input,
.form-field select,
.form-field textarea {
  font: inherit;
  padding: 8px 10px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--bg);
  color: var(--text-h);
}

.form-field textarea {
  min-height: 80px;
  resize: vertical;
}

.field-error {
  color: #d33;
  font-size: 14px;
}

.form-banner {
  padding: 10px 12px;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 15px;
}

.form-banner-error {
  background: rgba(221, 51, 51, 0.1);
  border: 1px solid rgba(221, 51, 51, 0.4);
  color: #d33;
}

.job-request-form button[type='submit'] {
  font: inherit;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
}

.job-request-form button[type='submit']:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
```

- [ ] **Step 3: Import the stylesheet in JobRequestForm.tsx**

Add near the top of `src/components/JobRequestForm.tsx` (after the existing imports):
```tsx
import './JobRequestForm.css'
```

- [ ] **Step 4: Type-check and visually verify**

Run: `npx tsc --noEmit` — expect no errors.
Run: `npm run dev`, visit `/` and `/thank-you`. Confirm the form is legibly styled (labeled fields stacked vertically, visible borders, styled submit button) and the thank-you page shows the confirmation message and a working "Back to home" link.

- [ ] **Step 5: Commit**

```bash
git add src/components/ThankYouPage.tsx src/components/JobRequestForm.css src/components/JobRequestForm.tsx
git commit -m "feat: add thank-you page and form styling"
```

---

### Task 6: End-to-end verification against the real webhook

**Files:** none (verification only)

- [ ] **Step 1: Verify successful submission**

Run: `npm run dev`. Fill out the form on `/` with valid values for every field (e.g. name "Test User", phone "+62 812-3456-7890", email "test@example.com", address "123 Main St", serviceType "Repair", description "Leaking pipe", urgency "Normal"). Submit.
Expected: button shows "Sending…", then the browser navigates to `/thank-you` showing the confirmation message. Check the Network tab: a POST to `https://n8n.paistudio.co/form-test/dce8db5f-f06c-4fe6-b834-f67f29241340` was made with a JSON body containing all 7 field values, and the response was 2xx.

- [ ] **Step 2: Verify failure handling**

Temporarily edit `src/lib/submitJobRequest.ts`, changing `WEBHOOK_URL` to an unreachable URL (e.g. `https://n8n.paistudio.co/form-test/does-not-exist`). Save, refill the form with valid values, submit.
Expected: an error banner ("Something went wrong — please try again.") appears above the form, the submit button re-enables, and the field values you typed are still present (not cleared).

- [ ] **Step 3: Revert the temporary URL change**

Read `src/lib/submitJobRequest.ts`, confirm `WEBHOOK_URL` is restored to `https://n8n.paistudio.co/form-test/dce8db5f-f06c-4fe6-b834-f67f29241340`, and that no other change was left behind from Step 2.

- [ ] **Step 4: Final full type-check**

Run: `npx tsc --noEmit`
Expected: no errors anywhere in the project.

- [ ] **Step 5: Commit (only if Step 3 changed anything, e.g. whitespace)**

```bash
git status
```
If clean, no commit needed — this task was verification-only. If `submitJobRequest.ts` shows a diff, restore it exactly and skip committing (it should match Task 3's committed version).
