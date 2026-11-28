import Link from 'next/link'
import PayOrderButton from '../../components/PayOrderButton'
import { apiFetch } from '../../lib/api'
import { currency } from '../../lib/currency'
import { getSessionToken } from '../../lib/session'

type Order = {
  _id: string
  orderNumber: string
  createdAt: string
  orderStatus: string
  paymentMethod: 'COD' | 'ONLINE'
  paymentStatus: string
  reservationExpiresAt?: string
  totalAmount: number
  items: { product: string; name: string; unit: string; quantity: number }[]
}

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })

async function loadOrders(token: string) {
  try {
    const response = await apiFetch('/orders/my-orders', {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (response.status === 401) return { signIn: true }
    if (response.status === 403) return { error: 'Use a customer account to see your orders.' }
    if (response.ok) {
      const { data }: { data: Order[] } = await response.json()
      return { orders: data, loadedAt: Date.now() }
    }
  } catch {
    return { error: 'Orders could not be loaded. Please try again.' }
  }
  return { error: 'Orders could not be loaded. Please try again.' }
}

export default async function OrdersPage() {
  const token = await getSessionToken()
  const result = token ? await loadOrders(token) : { signIn: true }

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <h1 className="mb-6 text-2xl font-semibold">My Orders</h1>

      {result.signIn && <p><Link href="/login" className="font-semibold">Log in</Link> to see your orders.</p>}
      {result.error && <p role="alert">{result.error}</p>}
      {result.orders?.length === 0 && (
        <p>You have no orders yet. <Link href="/" className="font-semibold">Browse products</Link></p>
      )}

      <div className="grid gap-4">
        {result.orders?.map(order => (
          <article key={order._id} className="rounded border border-stone-200 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{order.orderNumber}</h2>
                <p className="text-sm text-stone-600">
                  <time dateTime={order.createdAt}>{date.format(new Date(order.createdAt))}</time>
                </p>
              </div>
              <p className="rounded border border-stone-200 px-2 py-1 text-sm">
                {order.paymentMethod === 'ONLINE' && order.orderStatus === 'Pending'
                  ? 'Awaiting payment'
                  : order.orderStatus}
              </p>
            </div>

            <ul className="my-3 border-y border-stone-200 py-2 text-sm">
              {order.items.map(item => (
                <li key={item.product} className="py-1">{item.name} ({item.unit}) × {item.quantity}</li>
              ))}
            </ul>

            <div className="flex flex-wrap justify-between gap-3 text-sm">
              <p>{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Online payment'}</p>
              <p className="font-semibold">Total {currency.format(order.totalAmount)}</p>
            </div>
            {order.paymentMethod === 'ONLINE' && <p className="mt-2 text-sm">Payment: {order.paymentStatus}</p>}
            {order.paymentMethod === 'ONLINE' && order.orderStatus === 'Pending' &&
              order.paymentStatus === 'pending' && order.reservationExpiresAt &&
              Date.parse(order.reservationExpiresAt) > (result.loadedAt ?? 0) && <PayOrderButton orderId={order._id} />}
          </article>
        ))}
      </div>
    </main>
  )
}
