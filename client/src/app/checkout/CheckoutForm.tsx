'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import { clearCart, useCart } from '../../lib/cart'
import { currency } from '../../lib/currency'
import PayOrderButton from '../../components/PayOrderButton'
import { placeOrder } from './actions'

const field = 'w-full rounded border border-stone-300 px-3 py-2'

export default function CheckoutForm() {
  const items = useCart()
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<Awaited<ReturnType<typeof placeOrder>>>()
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const fields = new FormData(event.currentTarget)
    startTransition(async () => {
      const next = await placeOrder(items.map(({ product, quantity }) => ({
        productId: product._id,
        quantity,
      })), fields).catch(() => ({ error: 'The order could not be confirmed. Please try again later.' }))
      setResult(next)
      if ('order' in next && next.order) clearCart()
    })
  }

  if (result?.order) return (
    <>
      <h1 className="text-2xl font-semibold">
        {result.order.paymentMethod === 'ONLINE' ? 'Awaiting payment' : 'Order placed'}
      </h1>
      <p className="mt-3" role="status">Order {result.order.orderNumber} · {currency.format(result.order.totalAmount)} · {result.order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Razorpay TEST'}</p>
      {result.order.paymentMethod === 'ONLINE' && <PayOrderButton orderId={result.order.id} />}
      <div className="mt-4 flex flex-wrap gap-4">
        <Link href="/orders" className="font-semibold">View My Orders</Link>
        <Link href="/" className="font-semibold">Continue shopping</Link>
      </div>
    </>
  )

  if (!items.length) return <p>Your cart is empty. <Link href="/" className="font-semibold">Browse products</Link></p>

  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">Delivery &amp; payment</h1>
      <form onSubmit={submit} className="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
        <div>
          <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-4 font-semibold">Delivery address</legend>
            <label className="grid gap-1">Full name
              <input name="fullName" autoComplete="name" required className={field} />
            </label>
            <label className="grid gap-1">Phone
              <input name="phone" type="tel" autoComplete="tel" required className={field} />
            </label>
            <label className="grid gap-1 sm:col-span-2">Address
              <textarea name="address" autoComplete="street-address" required className={field} />
            </label>
            <label className="grid gap-1">City
              <input name="city" autoComplete="address-level2" required className={field} />
            </label>
            <label className="grid gap-1">PIN code
              <input name="pincode" inputMode="numeric" pattern="[0-9]{6}" autoComplete="postal-code" required className={field} />
            </label>
          </fieldset>
          <fieldset disabled={pending} className="mt-6 grid gap-2 border-t border-stone-200 pt-4">
            <legend className="font-semibold">Payment method</legend>
            <label className="flex items-center gap-2">
              <input type="radio" name="paymentMethod" value="COD" defaultChecked /> Cash on delivery
            </label>
            <label className="flex items-center gap-2">
              <input type="radio" name="paymentMethod" value="ONLINE" /> Razorpay TEST
            </label>
          </fieldset>
        </div>

        <section className="rounded border border-stone-200 p-4">
          <h2 className="font-semibold">Order summary</h2>
          <ul className="my-3 divide-y divide-stone-200">
            {items.map(({ product, quantity }) => (
              <li key={product._id} className="flex justify-between gap-3 py-2 text-sm">
                <span>{product.name} × {quantity}</span>
                <span>{currency.format(product.price * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="flex justify-between gap-3 border-t border-stone-200 pt-3 font-semibold">
            Estimated subtotal <span>{currency.format(subtotal)}</span>
          </p>
          {result?.error && <p role="alert" className="mt-3 text-sm text-red-800">{result.error}</p>}
          {result?.signIn && <p className="mt-3 text-sm"><Link href="/login" className="font-semibold">Log in again</Link> to place your order.</p>}
          <button type="submit" disabled={pending || result?.signIn}
            className="mt-4 w-full rounded bg-green-900 px-4 py-2 text-white disabled:opacity-50">
            {pending ? 'Placing order…' : 'Place order'}
          </button>
        </section>
      </form>
    </>
  )
}
