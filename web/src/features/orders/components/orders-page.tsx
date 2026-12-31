// features/orders/components/orders-page.tsx
"use client"
import React, { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Package, ShoppingBag } from 'lucide-react'
import useSWR from 'swr'
import { getOrdersService } from '@/shared/services/orders.service'
import { useAuth } from '@/hooks/useAuth'
import { formatMoney } from '@/shared/lib/format'
import { AuthRequired } from '@/shared/components/auth-required'
import { Badge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import type { Order, OrderItem } from '@/shared/types/api'

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function statusVariant(status: string): 'success' | 'destructive' | 'warning' | 'info' {
  switch (status) {
    case 'paid':
    case 'success':
    case 'succeeded':
    case 'delivered':
      return 'success'
    case 'failed':
    case 'canceled':
    case 'cancelled':
      return 'destructive'
    case 'shipped':
    case 'processing':
      return 'info'
    default:
      return 'warning'
  }
}

const ordersFetcher = getOrdersService

function OrderItemRow({ item }: { item: OrderItem }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const coverSrc = item.cover?.trim() || null
  const showCover = Boolean(coverSrc) && failedSrc !== coverSrc
  const title = item.product_name ?? 'Product item'
  const lineTotal = item.unit_price * item.quantity

  const titleNode = item.product_id ? (
    <Link
      href={`/products/${item.product_id}`}
      className="line-clamp-2 text-sm font-medium text-foreground transition-colors hover:text-accent-strong"
    >
      {title}
    </Link>
  ) : (
    <p className="line-clamp-2 text-sm font-medium text-foreground">{title}</p>
  )

  return (
    <li className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary sm:size-20">
        {showCover && coverSrc ? (
          <Image
            src={coverSrc}
            alt={title}
            fill
            sizes="80px"
            className="object-contain p-1.5"
            onError={() => setFailedSrc(coverSrc)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[10px] uppercase text-muted-foreground">
            No image
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        {titleNode}
        {item.summary && (
          <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{item.summary}</p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          {item.sku && <span className="font-mono">SKU {item.sku}</span>}
          <span>
            Qty <span className="font-medium text-foreground">{item.quantity}</span>
          </span>
          <span>
            <span className="tabular-nums">{formatMoney(item.unit_price)}</span> each
          </span>
        </div>
      </div>

      <p className="shrink-0 text-sm font-semibold tabular-nums text-foreground">
        {formatMoney(lineTotal)}
      </p>
    </li>
  )
}

const OrdersPage = () => {
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const { data, error, isLoading, mutate } = useSWR(
    isAuthenticated ? 'orders' : null,
    ordersFetcher,
    {
      shouldRetryOnError: false,
      revalidateOnFocus: false,
    }
  )

  const orders = data ?? []

  if (authLoading) {
    return (
      <div className="space-y-4" aria-label="Loading orders">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-40 animate-pulse rounded-xl bg-secondary" />
        ))}
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <AuthRequired
        icon={Package}
        title="Sign in to view your orders"
        description="Your order history is tied to your account. Sign in to see past purchases and track deliveries."
        redirect="/account/orders"
      />
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Orders</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Track and review your purchases.
          </p>
        </div>
      </div>

      <div className="mt-6">
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="mb-4 h-44 animate-pulse rounded-xl bg-secondary"
            />
          ))}

        {!isLoading && error && (
          <div className="flex flex-col items-center rounded-xl border border-destructive/25 bg-danger-soft px-6 py-12 text-center">
            <p className="text-sm text-destructive">
              Could not load your orders. Please try again.
            </p>
            <Button variant="outline" className="mt-5" onClick={() => void mutate()}>
              Try again
            </Button>
          </div>
        )}

        {!isLoading && !error && orders.length === 0 && (
          <div className="flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-16 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-secondary text-muted-foreground">
              <ShoppingBag aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">No orders yet</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              When you place an order it will show up here with its status and items.
            </p>
            <Button asChild className="mt-6">
              <Link href="/shop">Start shopping</Link>
            </Button>
          </div>
        )}

        {!isLoading && !error && orders.length > 0 && (
          <div className="space-y-4">
            {orders.map((order: Order) => {
              const itemCount = order.items.reduce(
                (acc, item) => acc + item.quantity,
                0
              )
              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-border bg-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">
                        Order <span className="font-mono text-xs">#{order.id.slice(0, 8)}</span>
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Placed on {formatDate(order.created_at)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={statusVariant(order.payment_status ?? 'pending')} className="capitalize">
                        {order.payment_status ?? 'pending'}
                      </Badge>
                      {order.status !== order.payment_status && order.status !== undefined && (
                        <Badge variant="secondary" className="capitalize">
                          {order.status}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {order.items.length > 0 && (
                    <ul className="divide-y divide-border px-5 py-4">
                      {order.items.map((item) => (
                        <OrderItemRow key={item.id} item={item} />
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border px-5 py-4">
                    <p className="text-sm text-muted-foreground">
                      {itemCount} {itemCount === 1 ? 'item' : 'items'}
                    </p>
                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                      {order.discount > 0 && (
                        <>
                          <span className="text-muted-foreground">
                            Subtotal:{' '}
                            <span className="tabular-nums text-foreground">
                              {formatMoney(order.subtotal)}
                            </span>
                          </span>
                          <span className="text-success">
                            Discount{order.coupon_code ? ` (${order.coupon_code})` : ''}:{' '}
                            <span className="tabular-nums">-{formatMoney(order.discount)}</span>
                          </span>
                        </>
                      )}
                      <p className="text-base font-semibold tabular-nums text-foreground">
                        {formatMoney(order.total)}
                      </p>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrdersPage
