'use server'

import { apiFetch } from '../../lib/api'
import { getSessionToken } from '../../lib/session'

type PaymentOrder = { razorpayOrderId: string; keyId: string; amount: number; currency: string }

export async function createPaymentOrder(orderId: string) {
  const token = await getSessionToken()
  if (!token) return { error: 'Log in to pay for this order.' }

  try {
    const response = await apiFetch('/payments/create', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderId }),
    })

    if (response.status === 401) return { error: 'Log in again to pay for this order.' }
    const result: { data?: PaymentOrder; message?: string } = await response.json()
    if (!response.ok || !result.data) return { error: result.message || 'Payment could not be started.' }
    return { payment: result.data }
  } catch {
    return { error: 'Payment could not be started. Please try again.' }
  }
}
