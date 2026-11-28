'use server'

import { revalidatePath } from 'next/cache'
import { apiFetch } from '../../../lib/api'
import { getSessionToken } from '../../../lib/session'

export async function saveLead(leadId: string, _state: { message: string; error?: boolean }, form: FormData) {
  const token = await getSessionToken()
  if (!token) return { error: true, message: 'Log in to make changes.' }

  try {
    const response = await apiFetch(`/leads/${encodeURIComponent(leadId)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: form.get('status'), followUpDate: form.get('followUpDate') || null }),
    })
    if (!response.ok) {
      const result: { message?: string } = await response.json()
      return { error: true, message: result.message || 'The lead could not be saved.' }
    }
  } catch {
    return { error: true, message: 'The lead could not be saved. Please try again.' }
  }

  revalidatePath('/staff/leads')
  return { message: 'Saved.' }
}
