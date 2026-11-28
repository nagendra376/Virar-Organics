'use client'

import { useActionState } from 'react'
import { saveLead } from './actions'

type Status = 'New' | 'Contacted' | 'Converted' | 'Lost'

const nextStatuses: Record<Status, Status[]> = {
  New: ['New', 'Contacted'],
  Contacted: ['Contacted', 'Converted', 'Lost'],
  Converted: ['Converted'],
  Lost: ['Lost'],
}

export default function LeadUpdateForm({ id, status, date }: { id: string; status: Status; date: string }) {
  const [state, action, pending] = useActionState(saveLead.bind(null, id), { message: '' })

  return (
    <form action={action}>
      <fieldset disabled={pending} className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1">
          Status
          <select name="status" key={status} defaultValue={status} className="rounded border border-stone-300 px-2 py-1">
            {nextStatuses[status].map(value => <option key={value}>{value}</option>)}
          </select>
        </label>
        <label className="grid gap-1">
          Follow-up date
          <input name="followUpDate" type="date" key={date} defaultValue={date} className="rounded border border-stone-300 px-2 py-1" />
        </label>
        <button type="submit" className="rounded bg-green-900 px-3 py-1.5 text-white disabled:opacity-50">
          {pending ? 'Saving…' : 'Save'}
        </button>
      </fieldset>
      {state.message && (
        <p role={state.error ? 'alert' : 'status'} className="mt-1">{state.message}</p>
      )}
    </form>
  )
}
