'use client'

import Link from 'next/link'
import { changeQuantity, removeFromCart, useCart } from '../../lib/cart'
import { currency } from '../../lib/currency'

export default function CartPage() {
  const items = useCart()
  const subtotal = items.reduce((total, item) => total + item.product.price * item.quantity, 0)

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="mb-5 text-2xl font-semibold">Your cart</h1>
      {items.length === 0 && <p>Your cart is empty.</p>}
      <ul className="max-w-2xl divide-y divide-stone-200">
        {items.map(({ product, quantity }) => (
          <li key={product._id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div>
              <Link className="font-semibold underline" href={`/products/${encodeURIComponent(product.slug)}`}>
                {product.name}
              </Link>
              <p className="text-sm text-stone-600">{currency.format(product.price)} / {product.unit}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={`Decrease ${product.name} quantity`}
                disabled={quantity <= 1} onClick={() => changeQuantity(product._id, quantity - 1)}
                className="rounded border border-stone-300 px-2 disabled:opacity-50">−</button>
              <span>{quantity}</span>
              <button type="button" aria-label={`Increase ${product.name} quantity`}
                disabled={quantity >= product.stock} onClick={() => changeQuantity(product._id, quantity + 1)}
                className="rounded border border-stone-300 px-2 disabled:opacity-50">+</button>
              <button type="button" aria-label={`Remove ${product.name}`} className="ml-2 text-sm underline"
                onClick={() => removeFromCart(product._id)}>Remove</button>
            </div>
          </li>
        ))}
      </ul>
      {items.length > 0 && <p className="mb-4 mt-2 font-semibold">Estimated subtotal {currency.format(subtotal)}</p>}
      <div className="flex items-center gap-4 text-sm">
        <Link href="/" className="underline">Continue shopping</Link>
        {items.length > 0 && <Link href="/checkout" className="rounded bg-green-900 px-4 py-2 text-white">Checkout</Link>}
      </div>
    </main>
  )
}
