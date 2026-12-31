"use client"
import React, { Suspense, useEffect } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CheckCircle2, XCircle, Info } from 'lucide-react'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/store'
import { resetCart } from '@/store/slices/cart-slice-items'
import { Button } from '@/shared/ui/button'

const Fallback = () => (
  <div className="container-page flex items-center justify-center py-24">
    <div
      role="status"
      aria-label="Loading"
      className="size-9 animate-spin rounded-full border-[3px] border-border border-t-foreground"
    />
  </div>
)

const CheckoutSuccessContent = () => {
  const searchParams = useSearchParams()
  const paymentIntent = searchParams.get('payment_intent')
  const redirectStatus = searchParams.get('redirect_status')
  const dispatch = useDispatch<AppDispatch>()

  // Covers the 3-D Secure redirect path where the checkout page never got to
  // reset its own cart state (only after an actually successful payment).
  useEffect(() => {
    if (redirectStatus === 'succeeded' || redirectStatus === 'success') {
      dispatch(resetCart())
    }
  }, [dispatch, redirectStatus])

  const hasIntent = Boolean(paymentIntent)
  // Stripe reports actual outcomes through these values; anything else must
  // never be presented as a successful payment.
  const succeeded =
    hasIntent &&
    (redirectStatus === 'succeeded' || redirectStatus === 'success')

  return (
    <div className="container-page flex items-center justify-center py-14 lg:py-20">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center sm:p-10">
        {succeeded && (
          <>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-success-soft text-success">
              <CheckCircle2 aria-hidden="true" className="size-7" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">Payment successful</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Thank you for your order. A confirmation has been recorded and you can
              review your orders any time from your account.
            </p>
            <div className="mt-7 flex flex-col gap-2">
              <Button asChild size="lg">
                <Link href="/account/orders">View your orders</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/shop">Continue shopping</Link>
              </Button>
            </div>
          </>
        )}

        {hasIntent && !succeeded && (
          <>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-danger-soft text-destructive">
              <XCircle aria-hidden="true" className="size-7" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">Payment not completed</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Your payment wasn&apos;t completed and no charge has been made. You can
              try again from your cart.
            </p>
            <div className="mt-7">
              <Button asChild size="lg" className="w-full">
                <Link href="/cart">Back to cart</Link>
              </Button>
            </div>
          </>
        )}

        {!hasIntent && (
          <>
            <span className="mx-auto grid size-14 place-items-center rounded-full bg-secondary text-foreground">
              <Info aria-hidden="true" className="size-7" />
            </span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight">No recent payment</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This page is shown after a completed Stripe payment. There is no pending
              payment linked to this visit.
            </p>
            <div className="mt-7">
              <Button asChild size="lg" className="w-full">
                <Link href="/shop">Continue shopping</Link>
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const CheckoutSuccessPage = () => {
  return (
    <Suspense fallback={<Fallback />}>
      <CheckoutSuccessContent />
    </Suspense>
  )
}

export default CheckoutSuccessPage
