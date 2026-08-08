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
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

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

  const email = values.email.trim()
  if (!email) {
    errors.email = 'Email is required.'
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Enter a valid email address.'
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
