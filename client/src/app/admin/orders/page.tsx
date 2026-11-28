import Link from 'next/link'
import { apiFetch } from '../../../lib/api'
import { currency } from '../../../lib/currency'
import { getSessionToken } from '../../../lib/session'
import StatusForm from './StatusForm'

type Order = {
  _id: string
  orderNumber: string
  createdAt: string
  orderStatus: string
  paymentMethod: 'COD' | 'ONLINE'
  paymentStatus: string
  totalAmount: number
  shippingAddress: { fullName: string; phone: string; address: string; city: string; pincode: string }
  items: { product: string; name: string; unit: string; quantity: number }[]
  nextStatuses: string[]
}

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })

async function loadOrders(token: string) {
  try {
    const response = await apiFetch('/orders/admin', { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) return { signIn: true }
    if (response.status === 403) return { error: 'Use an Admin account to manage orders.' }
    if (!response.ok) throw new Error('Order request failed')

    const { data }: { data: Order[] } = await response.json()
    return { orders: data }
  } catch {
    return { error: 'Orders could not be loaded. Please try again.' }
  }
}

export default async function AdminOrdersPage() {
  const token = await getSessionToken()
  const result = token ? await loadOrders(token) : { signIn: true }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="mb-5 text-2xl font-semibold">Manage orders</h1>
      {result.signIn && <p><Link href="/login" className="underline">Log in</Link> to manage orders.</p>}
      {result.error && <p role="alert">{result.error}</p>}
      {result.orders && (
        <nav aria-label="Admin" className="mb-5 flex gap-4 text-sm underline">
          <Link href="/admin/products">Products</Link>
          <Link href="/staff/leads">Leads</Link>
        </nav>
      )}
      {result.orders?.length === 0 && <p>No orders yet.</p>}
      {!!result.orders?.length && (
        <div className="overflow-x-auto rounded border border-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="p-3">Order</th>
                <th scope="col" className="p-3">Delivery address</th>
                <th scope="col" className="p-3">Items</th>
                <th scope="col" className="p-3">Total and payment</th>
                <th scope="col" className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {result.orders.map(order => (
                <tr key={order._id} className="border-t border-stone-200 align-top">
                  <td className="p-3">
                    <p className="font-semibold">{order.orderNumber}</p>
                    <time dateTime={order.createdAt}>{date.format(new Date(order.createdAt))}</time>
                  </td>
                  <td className="p-3">
                    <p>{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.phone}</p>
                    <p>{order.shippingAddress.address}, {order.shippingAddress.city} {order.shippingAddress.pincode}</p>
                  </td>
                  <td className="p-3">
                    <ul>{order.items.map(item => <li key={item.product}>{item.name} ({item.unit}) × {item.quantity}</li>)}</ul>
                  </td>
                  <td className="p-3">
                    <p className="font-semibold">{currency.format(order.totalAmount)}</p>
                    <p>{order.paymentMethod === 'COD' ? 'Cash on delivery' : 'Online'} · {order.paymentStatus}</p>
                    {order.orderStatus === 'Cancelled' && order.paymentMethod === 'ONLINE' && order.paymentStatus === 'paid' && (
                      <p className="mt-1">Review refund in Razorpay.</p>
                    )}
                  </td>
                  <td className="min-w-40 p-3">
                    <p className="mb-2 font-medium">{order.orderStatus}</p>
                    {order.nextStatuses.length > 0 && <StatusForm id={order._id} statuses={order.nextStatuses} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
