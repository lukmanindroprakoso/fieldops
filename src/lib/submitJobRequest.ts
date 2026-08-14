import type { JobRequestFormValues } from './validateJobRequest'

const WEBHOOK_URL = import.meta.env.VITE_MAKE_WEBHOOK_URL
const API_KEY = import.meta.env.VITE_MAKE_API_KEY

export type SubmitResult = { ok: true } | { ok: false; message: string }

const GENERIC_ERROR_MESSAGE = 'Something went wrong — please try again.'

export async function submitJobRequest(values: JobRequestFormValues): Promise<SubmitResult> {
  if (!WEBHOOK_URL) {
    console.error('VITE_MAKE_WEBHOOK_URL is not set')
    return { ok: false, message: GENERIC_ERROR_MESSAGE }
  }

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(API_KEY ? { 'x-make-apikey': API_KEY } : {}),
      },
      body: JSON.stringify(values),
    })

    if (!response.ok) {
      console.error('Job request submission failed with status', response.status)
      return { ok: false, message: GENERIC_ERROR_MESSAGE }
    }

    return { ok: true }
  } catch (error) {
    console.error('Job request submission failed', error)
    return { ok: false, message: GENERIC_ERROR_MESSAGE }
  }
}
