import Link from 'next/link'
import { notFound } from 'next/navigation'
import AddToCart from '../../../components/AddToCart'
import ProductPrice from '../../../components/ProductPrice'
import { getProduct } from '../../../lib/catalog'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await getProduct(slug).then(product => ({ product }), () => null)

  if (!result) {
    return <main className="mx-auto max-w-6xl px-5 py-8">
      <Link href="/" className="font-semibold">Back to products</Link>
      <p role="alert" className="mt-4">This product could not be loaded. Please try again.</p>
    </main>
  }

  const { product } = result
  if (!product) notFound()

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <Link href="/" className="text-sm font-semibold">Back to products</Link>
      <h1 className="mt-5 text-3xl font-semibold">{product.name}</h1>
      <p className="mt-3 max-w-2xl">{product.description}</p>
      <ProductPrice product={product} />
      <AddToCart product={product} />
    </main>
  )
}
