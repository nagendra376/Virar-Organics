type CheckoutOptions = {
  key: string
  order_id: string
  currency: string
  amount: number
  name: string
  handler: () => void
  modal: { ondismiss: () => void }
}

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => { open(): void }
  }
}

let pendingScript: Promise<void> | undefined

export async function loadRazorpay() {
  if (!window.Razorpay) {
    pendingScript ??= new Promise<void>((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve()
      script.onerror = () => {
        script.remove()
        reject(new Error('Razorpay Checkout could not be loaded. Please try again.'))
      }
      document.head.append(script)
    }).finally(() => {
      pendingScript = undefined
    })
    await pendingScript
  }

  if (!window.Razorpay) throw new Error('Razorpay Checkout is unavailable.')
  return window.Razorpay
}
