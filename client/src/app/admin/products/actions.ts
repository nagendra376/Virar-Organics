'use server'

import { revalidatePath } from 'next/cache'
import { apiFetch } from '../../../lib/api'
import { getSessionToken } from '../../../lib/session'

type State = { message: string; error?: boolean }

async function writeProduct(path: string, method: 'POST' | 'PATCH' | 'DELETE', body?: object): Promise<State> {
  const token = await getSessionToken()
  if (!token) return { error: true, message: 'Log in to manage products.' }

  try {
    const response = await apiFetch(path, {
      method,
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    if (!response.ok) {
      const result: { message?: string; errors?: { message: string }[] } = await response.json()
      return { error: true, message: result.errors?.[0]?.message || result.message || 'Product could not be saved.' }
    }
  } catch {
    return { error: true, message: 'Product could not be saved. Please try again.' }
  }

  revalidatePath('/admin/products')
  return { message: method === 'DELETE' ? 'Product removed from the storefront.' : 'Product saved.' }
}

export async function saveProduct(id: string | null, previousStock: number | null, _state: State, fields: FormData) {
  const price = fields.get('price')
  const stock = fields.get('stock')
  if (typeof price !== 'string' || !price.trim() || typeof stock !== 'string' || !stock.trim()) {
    return { error: true, message: 'Enter the price and stock.' }
  }

  const payload = {
    name: fields.get('name'),
    description: fields.get('description'),
    category: fields.get('category'),
    unit: fields.get('unit'),
    price: Number(price),
    ...(previousStock === Number(stock) ? {} : { stock: Number(stock), expectedStock: previousStock ?? undefined }),
  }

  return id
    ? writeProduct(`/products/${encodeURIComponent(id)}`, 'PATCH', payload)
    : writeProduct('/products', 'POST', payload)
}

export async function removeProduct(id: string) {
  return writeProduct(`/products/${encodeURIComponent(id)}`, 'DELETE')
}
