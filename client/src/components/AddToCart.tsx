'use client'

import { addToCart, useCart } from '../lib/cart'
import type { CartProduct } from '../lib/cart'

export default function AddToCart({ product }: { product: CartProduct }) {
  const quantity = useCart().find(item => item.product._id === product._id)?.quantity ?? 0
  const atLimit = quantity >= product.stock
  if (product.stock < 1) return null

  return (
    <div className="mt-4">
      <button type="button" disabled={atLimit} onClick={() => addToCart(product)}
        className="rounded bg-green-900 px-3 py-2 text-sm text-white disabled:opacity-50">
        {atLimit ? 'Stock limit reached' : 'Add to cart'}
      </button>
      {quantity > 0 && <p className="mt-1 text-sm text-stone-600" role="status">{quantity} in cart</p>}
    </div>
  )
}
