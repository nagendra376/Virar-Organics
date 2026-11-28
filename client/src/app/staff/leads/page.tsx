import Link from 'next/link'
import { apiFetch } from '../../../lib/api'
import { getSessionToken } from '../../../lib/session'
import LeadUpdateForm from './LeadUpdateForm'

type Lead = {
  _id: string
  name: string
  phone: string
  email: string
  productName: string
  quantity: string
  message?: string
  status: 'New' | 'Contacted' | 'Converted' | 'Lost'
  followUpDate?: string | null
}

const localDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' })

async function loadLeads(token: string) {
  try {
    const response = await apiFetch('/leads', { headers: { Authorization: `Bearer ${token}` } })
    if (response.status === 401) return { signIn: true }
    if (response.status === 403) return { error: 'Use an Admin or Sales Executive account to view leads.' }
    if (response.ok) {
      const { data }: { data: Lead[] } = await response.json()
      const today = localDate.format(new Date())
      const followUps = data.filter(lead => lead.followUpDate &&
        localDate.format(new Date(lead.followUpDate)) === today)
      return { leads: data, followUps }
    }
  } catch {
    return { error: 'Leads could not be loaded. Please try again.' }
  }
  return { error: 'Leads could not be loaded. Please try again.' }
}

export default async function LeadsPage() {
  const token = await getSessionToken()
  const result = token ? await loadLeads(token) : { signIn: true }

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <h1 className="mb-6 text-2xl font-semibold">Bulk Order Leads</h1>
      {result.signIn && <p><Link href="/login" className="underline">Log in</Link> to view leads.</p>}
      {result.error && <p role="alert">{result.error}</p>}
      {result.leads?.length === 0 && <p>No enquiries have been submitted.</p>}
      {result.followUps && (
        <section className="mb-6 rounded border border-stone-200 bg-stone-50 p-4">
          <h2 className="mb-3 font-semibold">Today&apos;s follow-ups</h2>
          {result.followUps.length === 0 ? <p className="text-sm">No follow-ups scheduled for today.</p> : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {result.followUps.map(lead => (
                <li key={lead._id} className="rounded border border-stone-200 bg-white p-3 text-sm">
                  <a href={`#lead-${lead._id}`} className="font-semibold underline">{lead.name}</a>
                  <p>{lead.phone} · {lead.productName} × {lead.quantity}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {!!result.leads?.length && (
        <div className="overflow-x-auto rounded border border-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50">
              <tr>
                <th scope="col" className="p-3">Lead</th>
                <th scope="col" className="p-3">Product and quantity</th>
                <th scope="col" className="p-3">Status and follow-up</th>
                <th scope="col" className="p-3">Notes</th>
              </tr>
            </thead>
            <tbody>
              {result.leads.map(lead => (
                <tr key={lead._id} id={`lead-${lead._id}`} className="border-t border-stone-200 align-top">
                  <td className="p-3">
                    <p className="font-semibold">{lead.name}</p>
                    <p>{lead.phone}</p>
                    <p>{lead.email}</p>
                  </td>
                  <td className="p-3">
                    <p>{lead.productName} × {lead.quantity}</p>
                    {lead.message && <p className="mt-1 text-stone-600">{lead.message}</p>}
                  </td>
                  <td className="min-w-72 p-3">
                    <LeadUpdateForm id={lead._id} status={lead.status}
                      date={lead.followUpDate ? localDate.format(new Date(lead.followUpDate)) : ''} />
                  </td>
                  <td className="p-3">
                    <Link href={`/staff/leads/${lead._id}/notes`} className="underline" aria-label={`Notes for ${lead.name}`}>Notes</Link>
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
