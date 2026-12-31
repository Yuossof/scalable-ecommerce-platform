// features/cart/components/cart-item.tsx
"use client"
import React, { useState } from 'react'
import Image from 'next/image'
import { Minus, Plus, Trash2 } from 'lucide-react'
import type { CartItem as CartItemType } from '@/shared/types/api'
import { useDispatch } from 'react-redux'
import type { AppDispatch } from '@/store'
import {
  removeCartItem,
  setCartItemQuantity,
} from '@/store/slices/cart-slice-items'
import { useToast } from '@/shared/hooks/use-toast'
import { ApiError } from '@/shared/lib/errors/apiError'
import { formatMoney } from '@/shared/lib/format'
import { cn } from '@/shared/lib/utils'
import Spinner from '@/shared/components/customs/spinner'

interface CartItemProps {
  item: CartItemType
}

const CartItem = ({ item }: CartItemProps) => {
  const dispatch = useDispatch<AppDispatch>()
  const toast = useToast()
  const [isRemoving, setIsRemoving] = useState(false)
  const [incLoading, setIncLoading] = useState(false)
  const [decLoading, setDecLoading] = useState(false)

  const quantity = item.quantity
  const totalPrice = item.price * quantity

  const handleRemove = async () => {
    try {
      setIsRemoving(true)
      await dispatch(removeCartItem(item.cart_item_id)).unwrap()
      toast.success('Item removed')
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Something went wrong')
    } finally {
      setIsRemoving(false)
    }
  }

  const updateQuantity = async (delta: 1 | -1) => {
    const next = quantity + delta
    if (next <= 0) {
      await handleRemove()
      return
    }

    try {
      if (delta === 1) setIncLoading(true)
      else setDecLoading(true)

      await dispatch(
        setCartItemQuantity({
          cartItemId: item.cart_item_id,
          skuId: item.sku_id,
          quantity: next,
        })
      ).unwrap()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : 'Something went wrong')
    } finally {
      setIncLoading(false)
      setDecLoading(false)
    }
  }

  return (
    <li
      className={cn(
        'p-4 transition-opacity duration-200 sm:p-5',
        isRemoving && 'opacity-50'
      )}
    >
      <div className="flex gap-4">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary sm:size-24">
          {item.cover ? (
            <Image
              src={item.cover}
              alt={item.product_name}
              fill
              sizes="(max-width: 640px) 80px, 96px"
              className="object-contain p-2"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[10px] uppercase text-muted-foreground">
              No image
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-medium leading-snug text-foreground">
                {item.product_name}
              </p>
              {item.summary && (
                <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                  {item.summary}
                </p>
              )}
              <p className="mt-1.5 text-xs text-muted-foreground tabular-nums">
                {formatMoney(item.price)} each
              </p>
            </div>

            <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground sm:text-base">
              {formatMoney(totalPrice)}
            </p>
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
            <div className="flex items-center rounded-lg border border-border bg-background p-0.5">
              <button
                type="button"
                onClick={() => updateQuantity(-1)}
                disabled={decLoading || isRemoving}
                aria-label="Decrease quantity"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 sm:size-8"
              >
                {decLoading ? (
                  <Spinner size={14} />
                ) : (
                  <Minus aria-hidden="true" className="size-3.5" />
                )}
              </button>
              <span
                className="w-8 text-center text-sm font-semibold tabular-nums text-foreground"
                aria-label={`Quantity: ${quantity}`}
              >
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(1)}
                disabled={incLoading || isRemoving}
                aria-label="Increase quantity"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50 sm:size-8"
              >
                {incLoading ? (
                  <Spinner size={14} />
                ) : (
                  <Plus aria-hidden="true" className="size-3.5" />
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => void handleRemove()}
              disabled={isRemoving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-danger-soft hover:text-destructive disabled:opacity-50"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}

export default CartItem
