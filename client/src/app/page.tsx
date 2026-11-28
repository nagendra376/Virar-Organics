import { redirect } from 'next/navigation'
import { getSessionRole } from '../lib/session'
import Link from 'next/link'
import AddToCart from '../components/AddToCart'
import ProductPrice from '../components/ProductPrice'
import { getCatalog } from '../lib/catalog'

type SearchParams = Record<string, string | string[] | undefined>

export default async function HomePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const role = await getSessionRole()
  if (role === 'admin') redirect('/admin')
  if (role === 'sales_executive') redirect('/staff/leads')

  const params = await searchParams
  const search = typeof params.search === 'string' ? params.search.trim() : ''
  const category = typeof params.category === 'string' ? params.category : ''
  const requestedPage = typeof params.page === 'string' ? Number(params.page) : 1
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1

  function catalogQuery(categorySlug: string, pageNumber: number) {
    const query = new URLSearchParams()
    if (search) query.set('search', search)
    if (categorySlug) query.set('category', categorySlug)
    if (pageNumber > 1) query.set('page', String(pageNumber))
    return query
  }

  const catalog = await getCatalog(catalogQuery(category, page)).catch(() => null)
  const categories = catalog?.[0].data ?? []
  const listing = catalog?.[1]

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Products</h1>
        <form action="/" className="flex w-full max-w-md gap-2">
          <label htmlFor="product-search" className="sr-only">Search products</label>
          <input id="product-search" name="search" type="search" defaultValue={search}
            key={search} placeholder="Search products" className="min-w-0 flex-1 rounded border border-stone-300 px-3 py-2" />
          {category && <input type="hidden" name="category" value={category} />}
          <button className="rounded bg-green-900 px-4 py-2 text-white">Search</button>
        </form>
      </div>

      {catalog && (
        <nav aria-label="Product categories" className="mb-6 flex flex-wrap gap-2">
          {[{ slug: '', name: 'All' }, ...categories].map(item => (
            <Link key={item.slug} href={{ pathname: '/', query: Object.fromEntries(catalogQuery(item.slug, 1)) }}
              aria-current={item.slug === category ? 'page' : undefined}
              className={item.slug === category
                ? 'rounded-full border border-green-900 bg-green-900 px-4 py-1 text-sm text-white'
                : 'rounded-full border border-stone-300 px-4 py-1 text-sm'}>
              {item.name}
            </Link>
          ))}
        </nav>
      )}

      {!catalog && <p role="alert">Products could not be loaded. Please try again.</p>}
      {listing?.products.length === 0 && <p>No products found.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {listing?.products.map(product => (
          <article key={product._id} className="rounded border border-stone-200 p-4">
            <h2 className="font-semibold">
              <Link href={`/products/${encodeURIComponent(product.slug)}`}>
                {product.name}
              </Link>
            </h2>
            <ProductPrice product={product} />
            <AddToCart product={product} />
          </article>
        ))}
      </div>

      {listing && (page > 1 || listing.pagination.totalPages > page) && (
        <nav aria-label="Product pages" className="mt-6 flex gap-4 text-sm">
          {page > 1 && (
            <Link className="font-semibold" href={{ pathname: '/', query: Object.fromEntries(catalogQuery(category, page - 1)) }}>
              Previous
            </Link>
          )}
          <span>Page {page}</span>
          {listing.pagination.totalPages > page && (
            <Link className="font-semibold" href={{ pathname: '/', query: Object.fromEntries(catalogQuery(category, page + 1)) }}>
              Next
            </Link>
          )}
        </nav>
      )}
    </main>
  )
}
