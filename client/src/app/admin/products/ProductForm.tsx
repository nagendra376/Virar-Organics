'use client'

import { useActionState } from 'react'
import { removeProduct, saveProduct } from './actions'

export type Category = { _id: string; name: string }
export type AdminProduct = {
  _id: string
  name: string
  description: string
  category: Category | null
  unit: string
  price: number
  stock: number
  isActive: boolean
}

const field = 'rounded border border-stone-300 px-3 py-2'

export default function ProductForm({ categories, product }: { categories: Category[]; product?: AdminProduct }) {
  const [state, action, pending] = useActionState(
    saveProduct.bind(null, product?._id ?? null, product?.stock ?? null), { message: '' },
  )

  return (
    <form action={action}>
      <fieldset disabled={pending || categories.length === 0} className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1">Name
          <input name="name" defaultValue={product?.name} required minLength={2} maxLength={150} className={field} />
        </label>
        <label className="grid gap-1">Category
          <select name="category" defaultValue={product?.category?._id ?? ''} required className={field}>
            <option value="">Select a category</option>
            {categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 sm:col-span-2">Description
          <textarea name="description" defaultValue={product?.description} required minLength={10} maxLength={2000} rows={2} className={field} />
        </label>
        <label className="grid gap-1">Unit
          <input name="unit" defaultValue={product?.unit} required maxLength={30} className={field} />
        </label>
        <label className="grid gap-1">Price (₹)
          <input name="price" type="number" min="0.01" step="0.01" defaultValue={product?.price} required className={field} />
        </label>
        <label className="grid gap-1">Stock
          <input key={product?.stock} name="stock" type="number" min="0" step="1" defaultValue={product?.stock} required className={field} />
        </label>
        <button className="self-end justify-self-start rounded bg-green-900 px-4 py-2 text-white disabled:opacity-50">
          {pending ? 'Saving…' : product ? 'Save changes' : 'Add product'}
        </button>
      </fieldset>
      {state.message && <p role={state.error ? 'alert' : 'status'} className="mt-2 text-sm">{state.message}</p>}
    </form>
  )
}

export function RemoveProduct({ id, name }: { id: string; name: string }) {
  const [state, action, pending] = useActionState(removeProduct.bind(null, id), { message: '' })

  return (
    <form action={action} className="mt-3">
      <button type="submit" disabled={pending} aria-label={`Remove ${name}`} className="text-sm text-red-900 font-semibold">
        {pending ? 'Removing…' : 'Remove from storefront'}
      </button>
      {state.message && <p role={state.error ? 'alert' : 'status'} className="mt-2 text-sm">{state.message}</p>}
    </form>
  )
}
