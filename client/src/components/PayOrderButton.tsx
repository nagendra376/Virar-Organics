'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createPaymentOrder } from '../app/orders/payment-actions'
import { loadRazorpay } from '../lib/razorpay-checkout'

export default function PayOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'busy' | 'submitted'>('idle')
  const [error, setError] = useState('')

  async function pay() {
    setState('busy')
    setError('')
    try {
      const Razorpay = await loadRazorpay()
      const result = await createPaymentOrder(orderId)
      if (!result.payment) throw new Error(result.error)

      const { amount, currency, keyId, razorpayOrderId } = result.payment
      if (!keyId.startsWith('rzp_test_')) throw new Error('Razorpay TEST mode is required.')
      const submitted = await new Promise<boolean>(resolve => {
        new Razorpay({
          key: keyId,
          order_id: razorpayOrderId,
          amount,
          currency,
          name: 'Virar Organics',
          handler: () => resolve(true),
          modal: { ondismiss: () => resolve(false) },
        }).open()
      })

      setState(submitted ? 'submitted' : 'idle')
      router.refresh()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Payment could not be started.')
      setState('idle')
    }
  }

  return (
    <div className="mt-4">
      {state === 'submitted' ? (
        <>
          <p role="status" className="text-sm">Payment submitted. Waiting for confirmation.</p>
          <button type="button" className="mt-2 text-sm font-semibold" onClick={() => router.refresh()}>Refresh status</button>
        </>
      ) : (
        <button type="button" disabled={state === 'busy'} onClick={() => void pay()}
          className="rounded bg-green-900 px-4 py-2 text-sm text-white disabled:opacity-50">
          {state === 'busy' ? 'Payment in progress…' : 'Pay now (TEST)'}
        </button>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-800">{error}</p>}
    </div>
  )
}
