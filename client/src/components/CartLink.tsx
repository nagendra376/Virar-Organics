'use client'

import Link from 'next/link'
import { useCart } from '../lib/cart'

export default function CartLink() {
  const quantity = useCart().reduce((total, item) => total + item.quantity, 0)
  return <Link href="/cart" className="text-sm underline">Cart ({quantity})</Link>
}
