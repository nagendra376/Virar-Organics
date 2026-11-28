'use client'

import Link from 'next/link'
import { useActionState } from 'react'
import { login, signup } from '../app/auth-actions'

const inputStyle = 'rounded border border-stone-300 px-3 py-2 font-normal'

export default function AuthForm({ register = false }: { register?: boolean }) {
  const [state, action, pending] = useActionState(register ? signup : login, { error: '' })
  const title = register ? 'Create an account' : 'Log in'

  return (
    <main className="mx-auto max-w-md px-5 py-8">
      <h1 className="mb-6 text-2xl font-semibold">{title}</h1>
      <form action={action} className="grid gap-4">
        {register && (
          <label className="grid gap-1 text-sm font-medium">
            Name
            <input name="name" autoComplete="name" required className={inputStyle} />
          </label>
        )}
        <label className="grid gap-1 text-sm font-medium">
          Email
          <input name="email" type="email" autoComplete="email" required className={inputStyle} />
        </label>
        <label className="grid gap-1 text-sm font-medium">
          Password
          <input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'}
            required className={inputStyle} />
        </label>
        {state.error && <p role="alert" className="text-sm text-red-800">{state.error}</p>}
        <button type="submit" disabled={pending} className="justify-self-start rounded bg-green-900 px-4 py-2 text-white disabled:opacity-50">
          {pending ? 'Please wait…' : title}
        </button>
      </form>
      <p className="mt-5 text-sm">
        <Link href={register ? '/login' : '/signup'} className="font-semibold">
          {register ? 'Log in to an existing account' : 'Create an account'}
        </Link>
      </p>
    </main>
  )
}
