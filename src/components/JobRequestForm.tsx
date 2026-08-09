import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  validateJobRequest,
  type JobRequestFormValues,
  type JobRequestFormErrors,
} from '../lib/validateJobRequest'
import { submitJobRequest } from '../lib/submitJobRequest'
import './JobRequestForm.css'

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
}
