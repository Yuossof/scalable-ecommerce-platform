// features/checkout/components/order-summary.tsx
"use client"
import React, { useState } from 'react'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import type { CartItem, CouponPreview } from '@/shared/types/api'
import { formatMoney } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import CouponForm from './coupon-form'

interface OrderSummaryProps {
  items: CartItem[]
  coupon: CouponPreview | null
  couponError: string
  applyingCoupon: boolean
  onApplyCoupon: (code: string) => Promise<void>
  onRemoveCoupon: () => void
  /** Once the order exists its coupon is fixed; only display the result. */
  canEditCoupon?: boolean
}

const OrderSummary = ({
  items,
  coupon,
  couponError,
  applyingCoupon,
  onApplyCoupon,
  onRemoveCoupon,
  canEditCoupon = true,
}: OrderSummaryProps) => {
  const [showItems, setShowItems] = useState(true)

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0)
  // Coupon totals are previewed by the backend and recalculated when the order
  // is created; the browser never submits a discount or total.
  const discount = coupon?.discount ?? 0
  const total = coupon ? coupon.total : subtotal

  return (
    <section
      aria-labelledby="order-summary-heading"
      className="rounded-xl border border-border bg-card lg:sticky lg:top-[172px]"
    >
      <div className="flex items-baseline justify-between gap-3 border-b border-border px-5 py-4">
        <h2 id="order-summary-heading" className="text-base font-semibold">
          Order summary
        </h2>
        <span className="text-xs text-muted-foreground">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      <div className="p-5">
        <button
          type="button"
          onClick={() => setShowItems((value) => !value)}
          aria-expanded={showItems}
          className="flex w-full cursor-pointer items-center justify-between text-sm font-medium text-foreground"
        >
          Order items
          <ChevronDown
            aria-hidden="true"
            className={cn('size-4 text-muted-foreground transition-transform', showItems && 'rotate-180')}
          />
        </button>

        {showItems && (
          <ul className="mt-4 space-y-4">
            {items.length === 0 && (
              <li className="text-sm text-muted-foreground">Your cart is empty.</li>
            )}
            {items.map((item) => (
              <li key={item.cart_item_id} className="flex gap-3">
                <div className="relative size-16 shrink-0">
                  <div className="size-full overflow-hidden rounded-lg border border-border bg-secondary">
                    {item.cover ? (
                      <Image
                        src={item.cover}
                        alt={item.product_name}
                        fill
                        sizes="64px"
                        className="object-contain p-1.5"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[10px] uppercase text-muted-foreground">
                        N/A
                      </div>
                    )}
                  </div>
                  <span
                    aria-label={`Quantity: ${item.quantity}`}
                    className="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-foreground px-1 text-[10px] font-bold leading-5 text-background"
                  >
                    {item.quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                    {item.product_name}
                  </p>
                  <p className="mt-1 text-sm tabular-nums text-muted-foreground">
                    {formatMoney(item.price)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}

        {canEditCoupon && (
          <div className="mt-5 border-t border-border pt-5">
            <CouponForm
              coupon={coupon}
              error={couponError}
              applying={applyingCoupon}
              onApply={onApplyCoupon}
              onRemove={onRemoveCoupon}
            />
          </div>
        )}

        <dl className="mt-5 space-y-2.5 border-t border-border pt-5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-medium tabular-nums">{formatMoney(subtotal)}</dd>
          </div>

          {coupon && (
            <div className="flex items-center justify-between text-success">
              <dt>Discount ({coupon.code})</dt>
              <dd className="font-medium tabular-nums">-{formatMoney(discount)}</dd>
            </div>
          )}

          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Shipping</dt>
            <dd className="font-medium text-success">Free</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-baseline justify-between border-t border-border pt-4">
          <span className="text-sm font-medium text-foreground">Total</span>
          <span className="font-display text-2xl font-semibold tracking-tight tabular-nums">
            {formatMoney(total)}
          </span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          The final total is calculated by our server when the order is created.
        </p>
      </div>
    </section>
  )
}

export default OrderSummary
