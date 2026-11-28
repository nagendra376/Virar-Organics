import Link from 'next/link'
import { apiFetch } from '../../lib/api'
import { currency } from '../../lib/currency'
import { getSessionToken } from '../../lib/session'
import AdminNav from './AdminNav'

type Metrics = { ordersToday: number; revenueThisMonth: number; newLeads: number }

async function loadDashboard(token: string) {
  try {
    const response = await apiFetch('/dashboard', { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) return { signIn: true }
    if (response.status === 403) return { error: 'Use an Admin account to view the dashboard.' }
    if (!response.ok) throw new Error('Dashboard request failed')

    const { data }: { data: Metrics } = await response.json()
    return { metrics: data }
  } catch {
    return { error: 'The dashboard could not be loaded. Please try again.' }
  }
}

export default async function DashboardPage() {
  const token = await getSessionToken()
  const result = token ? await loadDashboard(token) : { signIn: true }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="mb-5 text-2xl font-semibold">Dashboard</h1>
      {result.signIn && <p><Link href="/login" className="font-semibold">Log in</Link> to view the dashboard.</p>}
      {result.error && <p role="alert">{result.error}</p>}
      {result.metrics && (
        <>
          <AdminNav current="/admin" />
          <dl className="grid gap-4 sm:grid-cols-3">
            <div className="rounded border border-stone-200 p-4">
              <dt className="text-sm">Orders today</dt>
              <dd className="mt-1 text-2xl font-semibold">{result.metrics.ordersToday}</dd>
            </div>
            <div className="rounded border border-stone-200 p-4">
              <dt className="text-sm">Revenue this month</dt>
              <dd className="mt-1 text-2xl font-semibold">{currency.format(result.metrics.revenueThisMonth)}</dd>
            </div>
            <div className="rounded border border-stone-200 p-4">
              <dt className="text-sm">New leads</dt>
              <dd className="mt-1 text-2xl font-semibold">{result.metrics.newLeads}</dd>
            </div>
          </dl>
        </>
      )}
    </main>
  )
}
