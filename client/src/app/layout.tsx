import Link from 'next/link'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
  title: 'Virar Organics',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-white text-stone-900">
        <header className="border-b border-stone-200">
          <div className="mx-auto max-w-6xl px-5 py-4">
            <Link href="/" className="font-serif text-2xl font-bold text-green-950">Virar Organics</Link>
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
