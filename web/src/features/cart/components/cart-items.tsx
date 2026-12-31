// features/cart/components/cart-items.tsx
"use client"
import React from 'react'
import CartItem from './cart-item'
import CartItemSkeleton from './cart-item-skeleton'
import type { CartItem as CartItemType } from '@/shared/types/api'

interface CartItemsProps {
  items: CartItemType[]
  isLoading: boolean
}

const CartItems = ({ items, isLoading }: CartItemsProps) => {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="hidden items-center justify-between border-b border-border px-5 py-3 sm:flex">
        <span className="eyebrow text-muted-foreground">
          {isLoading ? 'Loading items' : `${items.length} ${items.length === 1 ? 'product' : 'products'}`}
        </span>
        <span className="eyebrow text-muted-foreground">Quantity / Price</span>
      </div>

      <ul className="divide-y divide-border">
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <CartItemSkeleton key={index} />
          ))}

        {!isLoading &&
          items.map((item) => (
            <CartItem key={item.cart_item_id} item={item} />
          ))}
      </ul>
    </div>
  )
}

export default CartItems
