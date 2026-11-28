'use server'

import { revalidatePath } from 'next/cache'
import { apiFetch } from '../../../../../lib/api'
import { getSessionToken } from '../../../../../lib/session'

export async function addNote(leadId: string, _state: { error: string }, form: FormData) {
  const token = await getSessionToken()
  if (!token) return { error: 'Log in to add a note.' }

  try {
    const response = await apiFetch(`/leads/${encodeURIComponent(leadId)}/notes`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ note: form.get('note') }),
    })

    if (!response.ok) {
      const result: { message?: string; errors?: { message: string }[] } = await response.json()
      return { error: result.errors?.[0]?.message || result.message || 'The note could not be saved.' }
    }
  } catch {
    return { error: 'The note could not be saved. Please try again.' }
  }

  revalidatePath(`/staff/leads/${encodeURIComponent(leadId)}/notes`)
  return { error: '' }
}
