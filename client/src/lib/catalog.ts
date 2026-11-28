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

async function fetchCatalog(path: string) {
  const configuredUrl = process.env.API_URL
  if (!configuredUrl) throw new Error('API_URL is missing')
  const baseUrl = configuredUrl.replace(/\/+$/, '').replace(/\/api$/, '')
  return fetch(`${baseUrl}/api${path}`, { cache: 'no-store' })
}

async function get<T>(path: string): Promise<T> {
  const response = await fetchCatalog(path)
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
  const response = await fetchCatalog(`/products/${encodeURIComponent(slug)}`)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Product request failed (${response.status})`)
  const { data }: { data: Product } = await response.json()
  return data
}
