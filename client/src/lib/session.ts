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
