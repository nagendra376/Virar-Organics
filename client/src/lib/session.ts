import { cache } from 'react'
import { apiFetch } from './api'
import { cookies } from 'next/headers'

const sessionCookie = 'virar_session'

export async function getSessionToken() {
  return (await cookies()).get(sessionCookie)?.value
}

export async function setSessionToken(token: string) {
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  })
}

export async function clearSessionToken() {
  (await cookies()).delete(sessionCookie)
}

export const getSessionRole = cache(async () => {
  const token = await getSessionToken()
  if (!token) return null

  try {
    const response = await apiFetch('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
    if (!response.ok) return null
    const { role }: { role: 'admin' | 'sales_executive' | 'customer' } = await response.json()
    return role
  } catch {
    return null
  }
})
