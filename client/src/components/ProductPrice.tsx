import type { Product } from '../lib/catalog'

import { currency } from '../lib/currency'

export default function ProductPrice({ product }: { product: Product }) {
  return (
    <div className="mt-3">
      <p>
        <strong>{currency.format(product.price)}</strong>
        <span className="text-sm text-stone-600"> / {product.unit}</span>
      </p>
      <p className="mt-2 text-sm text-stone-700">
        {product.stock > 0 ? 'In stock' : 'Out of stock'}
      </p>
    </div>
  )
}
