'use client'

import { useActionState } from 'react'
import { addNote } from './actions'

export default function NoteForm({ leadId }: { leadId: string }) {
  const [state, action, pending] = useActionState(addNote.bind(null, leadId), { error: '' })

  return (
    <form action={action} className="mb-6 grid gap-3">
      <label className="grid gap-1">
        Add a note
        <textarea name="note" required maxLength={1000} rows={3}
          className="rounded border border-stone-300 px-3 py-2" />
      </label>
      {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
      <button disabled={pending} className="justify-self-start rounded bg-green-900 px-3 py-2 text-white disabled:opacity-50">
        {pending ? 'Saving…' : 'Save note'}
      </button>
    </form>
  )
}
