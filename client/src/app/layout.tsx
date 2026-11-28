import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { getSessionToken } from '../lib/session'
import { logout } from './auth-actions'
import CartLink from '../components/CartLink'
import './globals.css'

export const metadata: Metadata = {
  title: 'Virar Organics',
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const signedIn = Boolean(await getSessionToken())
  return (
    <html lang="en">
      <body className="bg-white text-stone-900">
        <header className="border-b border-stone-200">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
            <Link href="/" className="font-serif text-2xl font-bold text-green-950">Virar Organics</Link>
            <nav aria-label="Store" className="flex flex-wrap items-center gap-4">
              <Link href="/bulk-enquiry" className="text-sm underline">Bulk Enquiry</Link>
              <Link href="/orders" className="text-sm underline">My Orders</Link>
              <CartLink />
              {signedIn ? (
                <form action={logout}>
                  <button type="submit" className="text-sm underline">Log out</button>
                </form>
              ) : <Link href="/login" className="text-sm underline">Log in</Link>}
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
