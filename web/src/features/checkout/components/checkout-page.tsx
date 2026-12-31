// features/checkout/components/checkout-page.tsx
"use client"
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import CheckoutSteps from './checkout-steps'
import ShippingForm from './shipping-form'
import PaymentForm from './payment-form'
import OrderReview from './order-review'
import OrderSummary from './order-summary'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch } from '@/store'
import {
  fetchCartItems,
  resetCart,
  selectCartItems,
  selectCartLoading,
} from '@/store/slices/cart-slice-items'
import { useAuth } from '@/hooks/useAuth'
import { useAddresses } from '../hooks/use-addresses'
import { useCoupon } from '../hooks/use-coupon'
import {
  createOrderService,
  type CreateOrderResult,
} from '@/shared/services/orders.service'
import { ApiError } from '@/shared/lib/errors/apiError'
import { cn } from '@/shared/lib/utils'
import { AuthRequired } from '@/shared/components/auth-required'
import { Button } from '@/shared/ui/button'
import { ShoppingCart, ShoppingBag } from 'lucide-react'
import type { Address, AddressInput } from '@/shared/types/api'
import type { PaymentIntentResult } from '@stripe/stripe-js'

export type CheckoutStep = 'shipping' | 'review' | 'payment'

const CheckoutPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const cartItems = useSelector(selectCartItems)
  const cartLoading = useSelector(selectCartLoading)

  const { addresses, isLoading: addressesLoading, refreshAddresses } = useAddresses(isAuthenticated)

  const [currentStep, setCurrentStep] = useState<CheckoutStep>('shipping')
  const [shippingData, setShippingData] = useState<AddressInput | null>(null)
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [orderResult, setOrderResult] = useState<CreateOrderResult | null>(null)
  const [creatingOrder, setCreatingOrder] = useState(false)
  const [orderError, setOrderError] = useState('')
  const couponState = useCoupon()
  const cartFetched = useRef(false)

  useEffect(() => {
    // Fetch once per authenticated session. The backend clears the cart when
    // the order is created, so re-fetching on an empty cart would loop.
    if (isAuthenticated && !cartFetched.current) {
      cartFetched.current = true
      void dispatch(fetchCartItems())
    }
  }, [dispatch, isAuthenticated, cartLoading])

  /**
   * Creates the order (and its PaymentIntent) the first time the user proceeds
   * from Review to Payment. Reusing the stored `clientSecret` on back-and-forth
   * navigation avoids creating duplicate orders — the backend clears the cart
   * when the order is created.
   */
  const handleContinueToPayment = useCallback(async () => {
    if (orderResult) {
      setCurrentStep('payment')
      return
    }

    setCreatingOrder(true)
    setOrderError('')
    try {
      const result = await createOrderService(couponState.coupon?.code)
      setOrderResult(result)
      setCurrentStep('payment')
    } catch (error) {
      setOrderError(
        error instanceof ApiError
          ? error.message
          : 'Could not create your order. Please try again.'
      )
    } finally {
      setCreatingOrder(false)
    }
  }, [orderResult, couponState.coupon])

  // Session is still being resolved.
  if (authLoading) {
    return (
      <div className="container-page flex items-center justify-center py-24">
        <div
          role="status"
          aria-label="Loading checkout"
          className="size-9 animate-spin rounded-full border-[3px] border-border border-t-foreground"
        />
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14 lg:py-20">
        <AuthRequired
          icon={ShoppingCart}
          title="Sign in to check out"
          description="Your cart and orders are tied to your account. Sign in to continue to checkout."
          redirect="/checkout"
        />
      </div>
    )
  }

  // Once the order is created the backend clears the cart (that is also why the
  // PaymentIntent already exists when we reach the payment step). An empty cart
  // before that point is a genuine "go shop" state.
  if (!cartLoading && !orderResult && cartItems.length === 0) {
    return (
      <div className="container-page py-14 lg:py-20">
        <div className="mx-auto w-full max-w-md rounded-xl border border-border bg-card p-8 text-center sm:p-10">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-secondary text-foreground">
            <ShoppingBag aria-hidden="true" className="size-5" />
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-tight sm:text-2xl">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Add some products to your cart before checking out.
          </p>
          <Button asChild size="lg" className="mt-7">
            <Link href="/shop">Browse products</Link>
          </Button>
        </div>
      </div>
    )
  }

  const handleShippingSubmit = (data: AddressInput, address: Address) => {
    setShippingData(data)
    setSelectedAddress(address)
    setCurrentStep('review')
  }

  const handlePaymentSuccess = (result: PaymentIntentResult) => {
    const intent = result.paymentIntent
    if (!intent?.id) return

    // The cart was already cleared server-side when the order was created;
    // reflect that locally so the header badge and future pages are correct.
    dispatch(resetCart())

    const params = new URLSearchParams({
      payment_intent: intent.id,
      payment_intent_client_secret: intent.client_secret ?? '',
      redirect_status: intent.status,
    })
    window.location.href = `/checkout/success?${params.toString()}`
  }

  const currentOrder = selectedAddress

  return (
    <div className="bg-background">
      <div className="border-b border-border bg-secondary/50">
        <div className="container-page flex flex-col gap-5 py-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link href="/cart" className="transition-colors hover:text-foreground">
                Cart
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-foreground">Checkout</span>
            </nav>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              Checkout
            </h1>
          </div>
          <CheckoutSteps currentStep={currentStep} />
        </div>
      </div>

      <main className="container-page py-8 lg:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-3 lg:gap-8">
          {currentStep === 'shipping' && (
            <div className="lg:col-span-2">
              <ShippingForm
                addresses={addresses}
                addressesLoading={addressesLoading}
                initialData={shippingData ?? undefined}
                onAddressesChanged={refreshAddresses}
                onSubmit={handleShippingSubmit}
              />
            </div>
          )}

          <div
            className={cn(
              currentStep === 'shipping' ? 'lg:col-span-1' : 'lg:col-span-2'
            )}
          >
            <OrderSummary
              items={cartItems}
              coupon={couponState.coupon}
              couponError={couponState.error}
              applyingCoupon={couponState.applying}
              onApplyCoupon={couponState.applyCoupon}
              onRemoveCoupon={couponState.removeCoupon}
              canEditCoupon={!orderResult}
            />
          </div>

          {currentStep === 'review' && (
            <div className="lg:col-span-1">
              <OrderReview
                address={currentOrder}
                creatingOrder={creatingOrder}
                orderError={orderError}
                onContinueToPayment={handleContinueToPayment}
                onEditShipping={() => setCurrentStep('shipping')}
              />
            </div>
          )}

          {currentStep === 'payment' && orderResult && (
            <div className="lg:col-span-1">
              <PaymentForm
                clientSecret={orderResult.clientSecret}
                onBack={() => setCurrentStep('review')}
                onSuccess={handlePaymentSuccess}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default CheckoutPage
