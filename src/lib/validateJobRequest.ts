export type JobRequestFormValues = {
  name: string
  phone: string
  email: string
  streetAddress: string
  city: string
  state: string
  postalCode: string
  serviceType: string
  description: string
  urgency: string
  scheduledTime: string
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

  if (!values.streetAddress.trim()) {
    errors.streetAddress = 'Street address is required.'
  }

  if (!values.city.trim()) {
    errors.city = 'City is required.'
  }

  if (!values.state.trim()) {
    errors.state = 'State/Province is required.'
  }

  if (!values.postalCode.trim()) {
    errors.postalCode = 'Postal code is required.'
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

  if (!values.scheduledTime) {
    errors.scheduledTime = 'Select a preferred date and time.'
  } else if (new Date(values.scheduledTime).getTime() < Date.now()) {
    errors.scheduledTime = 'Preferred date and time must be in the future.'
  }

  return errors
}
