'use server'

import { redirect } from 'next/navigation'
import { apiFetch } from '../lib/api'
import { clearSessionToken, setSessionToken } from '../lib/session'

type AuthState = { error: string }

async function authenticate(mode: 'login' | 'register', fields: FormData): Promise<AuthState> {
  const body = {
    email: String(fields.get('email') ?? '').trim(),
    password: String(fields.get('password') ?? ''),
    ...(mode === 'register' ? { name: String(fields.get('name') ?? '').trim() } : {}),
  }

  let destination = '/'
  try {
    const response = await apiFetch(`/auth/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const result: { token?: string; user?: { role: string }; message?: string; errors?: { message: string }[] } = await response.json()

    if (!response.ok || !result.token) {
      return { error: result.errors?.[0]?.message || result.message || 'Authentication failed.' }
    }
    await setSessionToken(result.token)
    if (result.user?.role === 'admin') destination = '/admin/orders'
    if (result.user?.role === 'sales_executive') destination = '/staff/leads'
  } catch {
    return { error: 'The account service is unavailable. Please try again.' }
  }

  redirect(destination)
}

export async function login(_state: AuthState, fields: FormData) {
  return authenticate('login', fields)
}

export async function signup(_state: AuthState, fields: FormData) {
  return authenticate('register', fields)
}

export async function logout() {
  await clearSessionToken()
  redirect('/')
}
