// features/checkout/components/order-review.tsx
"use client"
import React, { useState } from 'react'
import { ArrowRight, Check, CreditCard, Loader2, Pencil } from 'lucide-react'
import type { Address } from '@/shared/types/api'
import { Button } from '@/shared/ui/button'

interface OrderReviewProps {
  address: Address | null
  creatingOrder: boolean
  orderError: string
  onContinueToPayment: () => void
  onEditShipping: () => void
}

const OrderReview = ({
  address,
  creatingOrder,
  orderError,
  onContinueToPayment,
  onEditShipping,
}: OrderReviewProps) => {
  const [agreed, setAgreed] = useState(false)

  const buildingLabel = address?.building ? `, ${address.building}` : ''
  const areaLabel = address?.area ? `${address.area}, ` : ''

  return (
    <div className="space-y-4">
      <section
        aria-labelledby="review-shipping-heading"
        className="rounded-xl border border-border bg-card p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="review-shipping-heading" className="flex items-center gap-2 text-sm font-semibold">
            <span className="grid size-5 place-items-center rounded-full bg-success-soft text-success">
              <Check aria-hidden="true" className="size-3" strokeWidth={3} />
            </span>
            Shipping address
          </h2>
          <Button type="button" variant="ghost" size="sm" onClick={onEditShipping}>
            <Pencil aria-hidden="true" />
            Edit
          </Button>
        </div>

        <address className="mt-4 space-y-0.5 pl-7 text-sm not-italic leading-relaxed text-muted-foreground">
          <p className="font-medium text-foreground">{address?.full_name ?? '—'}</p>
          <p>
            {address?.street}
            {buildingLabel}
            {address?.apartment ? `, ${address.apartment}` : ''}
          </p>
          <p>
            {areaLabel}
            {address?.city ?? ''}
          </p>
          <p>{address?.phone ?? ''}</p>
        </address>
      </section>

      <section
        aria-labelledby="review-payment-heading"
        className="rounded-xl border border-border bg-card p-5"
      >
        <h2 id="review-payment-heading" className="flex items-center gap-2 text-sm font-semibold">
          <CreditCard aria-hidden="true" className="size-4 text-muted-foreground" />
          Payment method
        </h2>
        <p className="mt-2 pl-6 text-sm leading-relaxed text-muted-foreground">
          You&apos;ll pay securely with Stripe on the next step. Your total is calculated
          by our server when the order is created.
        </p>
      </section>

      {orderError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/25 bg-danger-soft px-4 py-3 text-sm text-destructive"
        >
          {orderError}
        </div>
      )}

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-card p-4">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-input accent-primary"
        />
        <span className="text-sm leading-relaxed text-muted-foreground">
          I agree to the{' '}
          <a href="/terms" className="font-medium text-foreground underline underline-offset-4">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="/privacy" className="font-medium text-foreground underline underline-offset-4">
            Privacy Policy
          </a>
          .
        </span>
      </label>

      <Button
        type="button"
        size="lg"
        onClick={onContinueToPayment}
        disabled={!agreed || creatingOrder}
        className="w-full"
      >
        {creatingOrder ? (
          <>
            <Loader2 aria-hidden="true" className="animate-spin" />
            Creating order…
          </>
        ) : (
          <>
            Continue to payment
            <ArrowRight aria-hidden="true" />
          </>
        )}
      </Button>
    </div>
  )
}

export default OrderReview
