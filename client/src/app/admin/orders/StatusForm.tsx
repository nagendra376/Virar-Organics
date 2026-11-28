'use client'

import { useActionState } from 'react'
import { changeStatus } from './actions'

export default function StatusForm({ id, statuses }: { id: string; statuses: string[] }) {
  const [state, action, pending] = useActionState(changeStatus.bind(null, id), { message: '' })

  return (
    <form action={action}>
      <fieldset disabled={pending} className="flex flex-wrap items-center gap-2">
        {statuses.map(status => (
          <button key={status} type="submit" name="status" value={status}
            className="rounded border border-stone-300 px-2 py-1 disabled:opacity-50">
            {status === 'Cancelled' ? 'Cancel order' : `Mark ${status.toLowerCase()}`}
          </button>
        ))}
      </fieldset>
      {state.message && <p className="mt-1" role={state.error ? 'alert' : 'status'}>{state.message}</p>}
    </form>
  )
}
