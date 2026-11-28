import Link from 'next/link'
import { apiFetch } from '../../../lib/api'
import { currency } from '../../../lib/currency'
import { getSessionToken } from '../../../lib/session'
import ProductForm, { RemoveProduct } from './ProductForm'
import type { AdminProduct, Category } from './ProductForm'

type ProductList = { products: AdminProduct[]; pagination: { page: number; totalPages: number } }

async function loadProducts(token: string, page: number) {
  try {
    const response = await apiFetch(`/products/admin?page=${page}`, { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) return { signIn: true }
    if (response.status === 403) return { error: 'Use an Admin account to manage products.' }
    if (!response.ok) throw new Error('Products request failed')

    const listing: ProductList = await response.json()
    const categoriesResponse = await apiFetch('/categories')
    if (!categoriesResponse.ok) throw new Error('Categories request failed')
    const { data: categories }: { data: Category[] } = await categoriesResponse.json()
    return { listing, categories }
  } catch {
    return { error: 'Products or categories could not be loaded. Please try again.' }
  }
}

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  const { page } = await searchParams
  const requested = Number(typeof page === 'string' ? page : 1)
  const current = Number.isSafeInteger(requested) && requested > 0 ? requested : 1
  const token = await getSessionToken()
  const result = token ? await loadProducts(token, current) : { signIn: true }
  const { listing, categories } = result

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="mb-5 text-2xl font-semibold">Manage products</h1>
      {result.signIn && <p><Link href="/login" className="underline">Log in</Link> to manage products.</p>}
      {result.error && <p role="alert">{result.error}</p>}
      {listing && categories && (
        <>
          <nav aria-label="Admin" className="mb-5 flex gap-4 text-sm underline">
            <Link href="/admin/orders">Orders</Link>
            <Link href="/staff/leads">Leads</Link>
          </nav>

          <details className="mb-6 rounded border border-stone-200 p-4">
            <summary className="cursor-pointer font-semibold">Add product</summary>
            <div className="mt-4">
              {categories.length ? <ProductForm categories={categories} /> : <p>No product categories are available.</p>}
            </div>
          </details>

          {listing.products.length === 0 && <p>No products on this page.</p>}
          <ul className="divide-y divide-stone-200">
            {listing.products.map(product => (
              <li key={product._id} className="py-4">
                <details>
                  <summary className="cursor-pointer">
                    <span className="font-semibold">{product.name}</span>
                    <span className="ml-2 text-sm text-stone-600">
                      {currency.format(product.price)} / {product.unit} · Stock {product.stock}
                      {!product.isActive && ' · Removed'}
                    </span>
                  </summary>
                  <div className="mt-4">
                    <ProductForm categories={categories} product={product} />
                    {product.isActive && <RemoveProduct id={product._id} name={product.name} />}
                  </div>
                </details>
              </li>
            ))}
          </ul>

          {(current > 1 || current < listing.pagination.totalPages) && (
            <nav aria-label="Product pages" className="mt-5 flex gap-4 text-sm">
              {current > 1 && <Link href={`?page=${current - 1}`} className="underline">Previous</Link>}
              <span>Page {current}</span>
              {current < listing.pagination.totalPages && <Link href={`?page=${current + 1}`} className="underline">Next</Link>}
            </nav>
          )}
        </>
      )}
    </main>
  )
}
