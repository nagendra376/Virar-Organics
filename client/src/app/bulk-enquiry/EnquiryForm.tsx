'use client'

import Link from 'next/link'
import { useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import { submitEnquiry } from './actions'

const field = 'w-full rounded border border-stone-300 px-3 py-2'

export default function EnquiryForm() {
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<Awaited<ReturnType<typeof submitEnquiry>>>()

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const fields = new FormData(event.currentTarget)
    startTransition(async () => {
      const next = await submitEnquiry(fields).catch(() => ({
        error: 'Your enquiry could not be submitted. Please try again.',
      }))
      setResult(next)
    })
  }

  if (result?.submitted) return (
    <>
      <p role="status">Your enquiry was submitted.</p>
      <Link href="/" className="mt-4 inline-block font-semibold">Back to products</Link>
    </>
  )

  return (
    <form onSubmit={submit}>
      <fieldset disabled={pending} className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1">Name
          <input name="name" autoComplete="name" required className={field} />
        </label>
        <label className="grid gap-1">Phone
          <input name="phone" type="tel" autoComplete="tel" required className={field} />
        </label>
        <label className="grid gap-1 sm:col-span-2">Email
          <input name="email" type="email" autoComplete="email" required className={field} />
        </label>
        <label className="grid gap-1">Product
          <input name="productName" required className={field} />
        </label>
        <label className="grid gap-1">Quantity
          <input name="quantity" placeholder="e.g. 25 kg" required className={field} />
        </label>
        <label className="grid gap-1 sm:col-span-2">Message
          <textarea name="message" rows={4} required className={field} />
        </label>
        {result?.error && <p role="alert" className="text-sm text-red-800 sm:col-span-2">{result.error}</p>}
        <button type="submit" className="justify-self-start rounded bg-green-900 px-4 py-2 text-white disabled:opacity-50">
          {pending ? 'Submitting…' : 'Submit enquiry'}
        </button>
      </fieldset>
    </form>
  )
}
