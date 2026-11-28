'use client'

import { useSyncExternalStore } from 'react'
import type { Product } from './catalog'

export type CartProduct = Pick<Product, '_id' | 'slug' | 'name' | 'price' | 'stock' | 'unit'>
type CartItem = { product: CartProduct; quantity: number }

const storageKey = 'virar-organics-cart'
const changeEvent = 'virar-cart-change'

function subscribe(listener: () => void) {
  window.addEventListener(changeEvent, listener)
  return () => window.removeEventListener(changeEvent, listener)
}

function snapshot() {
  return sessionStorage.getItem(storageKey) ?? '[]'
}

function readCart(value: string): CartItem[] {
  try {
    const items = JSON.parse(value)
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

function saveCart(items: CartItem[]) {
  sessionStorage.setItem(storageKey, JSON.stringify(items))
  window.dispatchEvent(new Event(changeEvent))
}

export function useCart() {
  return readCart(useSyncExternalStore(subscribe, snapshot, () => '[]'))
}

export function addToCart(product: CartProduct) {
  if (product.stock < 1) return
  const items = readCart(snapshot())
  const current = items.find(item => item.product._id === product._id)
  const next = { product, quantity: Math.min((current?.quantity ?? 0) + 1, product.stock) }
  saveCart(current ? items.map(item => item === current ? next : item) : [...items, next])
}

export function changeQuantity(productId: string, quantity: number) {
  const items = readCart(snapshot())
  saveCart(items.map(item => item.product._id === productId
    ? { ...item, quantity: Math.max(1, Math.min(quantity, item.product.stock)) }
    : item))
}

export function removeFromCart(productId: string) {
  saveCart(readCart(snapshot()).filter(item => item.product._id !== productId))
}

export function clearCart() {
  saveCart([])
}
