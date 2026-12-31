// features/cart/components/cart-summary.tsx
"use client"
import React from 'react'
import Link from 'next/link'
import { ArrowRight, Lock } from 'lucide-react'
import type { CartItem } from '@/shared/types/api'
import { formatMoney } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

interface CartSummaryProps {
  items: CartItem[]
}

const CartSummary = ({ items }: CartSummaryProps) => {
  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const total = subtotal
  const hasItems = items.length > 0

  return (
    <aside
      aria-labelledby="cart-summary-heading"
      className="rounded-xl border border-border bg-card lg:sticky lg:top-[172px]"
    >
      <div className="border-b border-border px-5 py-4">
        <h2 id="cart-summary-heading" className="text-base font-semibold">
          Order summary
        </h2>
      </div>

      <div className="p-5">
        <dl className="space-y-2.5 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd className="font-medium tabular-nums">{formatMoney(subtotal)}</dd>
          </div>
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
        <p className="mt-1.5 text-xs text-muted-foreground">
          Taxes are calculated at checkout.
        </p>

        {hasItems ? (
          <Button asChild size="lg" className="mt-5 w-full">
            <Link href="/checkout">
              Proceed to checkout
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button size="lg" className="mt-5 w-full" disabled>
            Proceed to checkout
          </Button>
        )}

        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Lock aria-hidden="true" className="size-3.5" />
          Secure checkout with Stripe
        </p>
      </div>
    </aside>
  )
}

export default CartSummary
