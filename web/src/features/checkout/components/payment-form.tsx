// features/checkout/components/payment-form.tsx
"use client"
import React, { useState } from 'react'
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js'
import type { PaymentIntentResult } from '@stripe/stripe-js'
import { ArrowLeft, CreditCard, Loader2, Lock } from 'lucide-react'
import { getStripePromise } from '@/shared/lib/stripe'
import { Button } from '@/shared/ui/button'

interface PaymentFormProps {
  clientSecret: string
  onBack: () => void
  onSuccess: (result: PaymentIntentResult) => void
}

const appearance = {
  theme: 'stripe' as const,
  variables: {
    colorPrimary: '#111315',
    colorText: '#111315',
    colorBackground: '#ffffff',
    borderRadius: '10px',
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
  },
}

interface CheckoutFormProps {
  onBack: () => void
  onSuccess: (result: PaymentIntentResult) => void
}

const CheckoutForm = ({ onBack, onSuccess }: CheckoutFormProps) => {
  const stripe = useStripe()
  const elements = useElements()
  const [processing, setProcessing] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!stripe || !elements || processing) return

    setProcessing(true)
    setErrorMessage('')

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/checkout/success`,
      },
      // Keep control in this page for cards that don't require further steps;
      // banks that require 3-D Secure redirect to `return_url` instead.
      redirect: 'if_required',
    })

    if (result.error) {
      setErrorMessage(result.error.message ?? 'Payment failed. Please try again.')
      setProcessing(false)
      return
    }

    onSuccess(result)
  }

  return (
    <section
      aria-labelledby="payment-heading"
      className="rounded-xl border border-border bg-card p-5 sm:p-6 lg:p-8"
    >
      <h2 id="payment-heading" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
        <CreditCard aria-hidden="true" className="size-5 text-muted-foreground" />
        Payment
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Pay securely with Stripe. We never store your card details.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <PaymentElement options={{ layout: 'tabs' as const }} />

        {errorMessage && (
          <div
            role="alert"
            className="rounded-lg border border-destructive/25 bg-danger-soft px-4 py-3 text-sm text-destructive"
          >
            {errorMessage}
          </div>
        )}

        <Button type="submit" size="lg" disabled={!stripe || processing} className="w-full">
          {processing ? (
            <>
              <Loader2 aria-hidden="true" className="animate-spin" />
              Processing…
            </>
          ) : (
            <>
              <Lock aria-hidden="true" />
              Pay now
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onBack}
          disabled={processing}
          className="w-full"
        >
          <ArrowLeft aria-hidden="true" />
          Back to review
        </Button>
      </form>
    </section>
  )
}

function PaymentForm({ clientSecret, onBack, onSuccess }: PaymentFormProps) {
  const stripePromise = getStripePromise()

  return (
    <Elements
      stripe={stripePromise}
      options={{ clientSecret, appearance }}
    >
      <CheckoutForm onBack={onBack} onSuccess={onSuccess} />
    </Elements>
  )
}

export default PaymentForm
