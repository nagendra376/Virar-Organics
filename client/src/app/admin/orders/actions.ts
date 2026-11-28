'use server'

import { revalidatePath } from 'next/cache'
import { apiFetch } from '../../../lib/api'
import { getSessionToken } from '../../../lib/session'

export async function changeStatus(id: string, _state: { message: string; error?: boolean }, form: FormData) {
  const token = await getSessionToken()
  if (!token) return { error: true, message: 'Log in to update orders.' }

  try {
    const response = await apiFetch(`/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: form.get('status') }),
    })
    if (!response.ok) {
      const result: { message?: string } = await response.json()
      return { error: true, message: result.message || 'Order could not be updated.' }
    }
  } catch {
    return { error: true, message: 'Order could not be updated. Please try again.' }
  }

  revalidatePath('/admin/orders')
  return { message: 'Order updated.' }
}
