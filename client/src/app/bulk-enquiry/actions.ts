'use server'

import { apiFetch } from '../../lib/api'

export async function submitEnquiry(fields: FormData) {
  const enquiry = {
    name: fields.get('name'),
    phone: fields.get('phone'),
    email: fields.get('email'),
    productName: fields.get('productName'),
    quantity: fields.get('quantity'),
    message: fields.get('message'),
  }

  try {
    const response = await apiFetch('/leads/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(enquiry),
    })
    if (response.ok) return { submitted: true }

    const result: { errors?: { message: string }[] } = await response.json()
    return { error: result.errors?.[0]?.message || 'Your enquiry could not be submitted. Please try again.' }
  } catch {
    return { error: 'Your enquiry could not be submitted. Please try again.' }
  }
}
