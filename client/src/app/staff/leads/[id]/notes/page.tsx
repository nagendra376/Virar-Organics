import Link from 'next/link'
import { apiFetch } from '../../../../../lib/api'
import { getSessionToken } from '../../../../../lib/session'
import NoteForm from './NoteForm'

type LeadNotes = {
  name: string
  notes: { _id: string; note: string; author: { name: string } | null; createdAt: string }[]
}

const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' })

async function loadNotes(id: string, token: string) {
  try {
    const response = await apiFetch(`/leads/${encodeURIComponent(id)}/notes`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (response.status === 401) return { signIn: true }
    if (response.status === 403) return { error: 'Use an Admin or Sales Executive account to view notes.' }
    if (response.status === 404) return { error: 'Lead not found.' }
    if (!response.ok) throw new Error('Notes request failed')

    const { data }: { data: LeadNotes } = await response.json()
    return { data }
  } catch {
    return { error: 'Notes could not be loaded. Please try again.' }
  }
}

export default async function LeadNotesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const token = await getSessionToken()
  const result = token ? await loadNotes(id, token) : { signIn: true }

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Link href="/staff/leads" className="text-sm font-semibold">Back to leads</Link>
      <h1 className="my-4 text-2xl font-semibold">{result.data ? `Notes for ${result.data.name}` : 'Lead notes'}</h1>
      {result.signIn && <p><Link href="/login" className="font-semibold">Log in</Link> to view notes.</p>}
      {result.error && <p role="alert">{result.error}</p>}
      {result.data && (
        <>
          <NoteForm leadId={id} />
          {result.data.notes.length === 0 && <p>No notes yet.</p>}
          <ul className="divide-y divide-stone-200">
            {result.data.notes.map(note => (
              <li key={note._id} className="py-3">
                <p className="whitespace-pre-wrap">{note.note}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {note.author?.name ?? 'Staff'} · <time dateTime={note.createdAt}>{date.format(new Date(note.createdAt))}</time>
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
