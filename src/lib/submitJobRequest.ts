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
      console.error('Job request submission failed with status', response.status)
      return { ok: false, message: GENERIC_ERROR_MESSAGE }
    }

    return { ok: true }
  } catch (error) {
    console.error('Job request submission failed', error)
    return { ok: false, message: GENERIC_ERROR_MESSAGE }
  }
}
