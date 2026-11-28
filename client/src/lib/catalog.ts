import { apiFetch } from './api'

type Category = { _id: string; name: string; slug: string }

export type Product = {
  _id: string
  slug: string
  name: string
  description: string
  price: number
  stock: number
  unit: string
}

type ProductList = {
  products: Product[]
  pagination: { totalPages: number }
}

async function get<T>(path: string): Promise<T> {
  const response = await apiFetch(path)
  if (!response.ok) throw new Error(`Catalog request failed (${response.status})`)
  return response.json()
}

export function getCatalog(filters: URLSearchParams) {
  return Promise.all([
    get<{ data: Category[] }>('/categories'),
    get<ProductList>(`/products?${filters}`),
  ])
}

export async function getProduct(slug: string): Promise<Product | null> {
  const response = await apiFetch(`/products/${encodeURIComponent(slug)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Product request failed (${response.status})`)
  const { data }: { data: Product } = await response.json()
  return data
}
