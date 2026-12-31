// features/cart/components/cart-page.tsx
"use client"
import React, { useEffect } from 'react'
import { ArrowRight, RotateCcw, ShieldCheck, ShoppingCart, Truck } from 'lucide-react'
import Link from 'next/link'
import CartItems from './cart-items'
import CartSummary from './cart-summary'
import EmptyCart from './empty-cart'
import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch } from '@/store'
import {
  fetchCartItems,
  selectCartItems,
  selectCartLoading,
} from '@/store/slices/cart-slice-items'
import { useAuth } from '@/hooks/useAuth'
import { AuthRequired } from '@/shared/components/auth-required'
import { Button } from '@/shared/ui/button'

const perks = [
  { icon: Truck, label: 'Free shipping over $100' },
  { icon: ShieldCheck, label: 'Secure payment' },
  { icon: RotateCcw, label: '30-day returns' },
]

const CartPage = () => {
  const dispatch = useDispatch<AppDispatch>()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const items = useSelector(selectCartItems)
  const isCartLoading = useSelector(selectCartLoading)

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCartItems())
    }
  }, [dispatch, isAuthenticated])

  // Session is still being resolved.
  if (authLoading) {
    return (
      <div className="container-page py-8 lg:py-10">
        <div className="h-8 w-48 animate-pulse rounded bg-secondary" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <CartItems items={[]} isLoading />
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="container-page py-14 lg:py-20">
        <AuthRequired
          icon={ShoppingCart}
          title="Sign in to view your cart"
          description="Your cart is tied to your account. Sign in to pick up where you left off."
          redirect="/cart"
        />
      </div>
    )
  }

  if (!isCartLoading && items.length === 0) {
    return <EmptyCart />
  }

  const itemCount = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className="bg-background">
      <div className="container-page py-8 lg:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Shopping cart</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {isCartLoading
                ? 'Loading your cart…'
                : `${itemCount} ${itemCount === 1 ? 'item' : 'items'} in your cart`}
            </p>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/shop">
              Continue shopping
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-6 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
          <div>
            <CartItems items={items} isLoading={isCartLoading} />

            <ul className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-3">
              {perks.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                  <Icon aria-hidden="true" className="size-4 shrink-0 text-foreground" />
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          </div>

          <CartSummary items={items} />
        </div>
      </div>
    </div>
  )
}

export default CartPage
