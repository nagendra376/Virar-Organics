'use server'

import { apiFetch } from '../../lib/api'
import { clearSessionToken, getSessionToken } from '../../lib/session'

type OrderItem = { productId: string; quantity: number }
type Confirmation = { _id: string; orderNumber: string; totalAmount: number }

export async function placeOrder(items: OrderItem[], fields: FormData) {
  const token = await getSessionToken()
  if (!token) return { signIn: true }

  const paymentMethod = fields.get('paymentMethod')
  if (paymentMethod !== 'COD' && paymentMethod !== 'ONLINE') {
    return { error: 'Select a payment method.' }
  }

  const shippingAddress = {
    fullName: String(fields.get('fullName') ?? '').trim(),
    phone: String(fields.get('phone') ?? '').trim(),
    address: String(fields.get('address') ?? '').trim(),
    city: String(fields.get('city') ?? '').trim(),
    pincode: String(fields.get('pincode') ?? '').trim(),
  }

  if (Object.values(shippingAddress).some(value => !value) || !/^\d{6}$/.test(shippingAddress.pincode)) {
    return { error: 'Complete the delivery address with a six-digit PIN code.' }
  }

  try {
    const response = await apiFetch('/orders', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, shippingAddress, paymentMethod }),
    })

    if (response.status === 401) {
      await clearSessionToken()
      return { signIn: true }
    }
    if (response.status === 403) return { error: 'Use a customer account to place an order.' }

    const result: { data?: Confirmation; message?: string } = await response.json()
    if (!response.ok || !result.data) {
      return { error: result.message || 'The order could not be placed.' }
    }

    return {
      order: {
        id: result.data._id,
        orderNumber: result.data.orderNumber,
        totalAmount: result.data.totalAmount,
        paymentMethod,
      },
    }
  } catch {
    return { error: 'The order could not be confirmed. Please try again later.' }
  }
}
