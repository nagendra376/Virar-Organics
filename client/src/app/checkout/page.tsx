import Link from 'next/link'
import { getSessionToken } from '../../lib/session'
import CheckoutForm from './CheckoutForm'

export default async function CheckoutPage() {
  const token = await getSessionToken()

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      {token ? <CheckoutForm /> : (
        <>
          <h1 className="mb-4 text-2xl font-semibold">Checkout</h1>
          <p><Link href="/login" className="font-semibold">Log in</Link> to place your order.</p>
        </>
      )}
    </main>
  )
}
