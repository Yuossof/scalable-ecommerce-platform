"use client"

import Image from "next/image"
import { Loader2 } from "lucide-react"
import type { OrderItem, Product } from "@/shared/types/api"
import { Badge } from "@/shared/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"

interface ProductDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product | null
  orderItem?: OrderItem | null
  loading?: boolean
  hasError?: boolean
}

export default function ProductDetailsDialog({
  open,
  onOpenChange,
  product,
  orderItem = null,
  loading = false,
  hasError = false,
}: ProductDetailsDialogProps) {
  const title = product?.name ?? orderItem?.product_name ?? "Product details"
  const cover = product?.cover ?? orderItem?.cover ?? null
  const orderedSkuExists = Boolean(
    orderItem?.sku && product?.skus.some((sku) => sku.sku === orderItem.sku)
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" onClose={() => onOpenChange(false)}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Product information and SKU variants.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          {loading ? (
            <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" />
              Loading product details...
            </div>
          ) : (
            <>
              {hasError && orderItem && (
                <p className="rounded-md border border-border bg-secondary/40 p-3 text-xs text-muted-foreground">
                  The current product record is unavailable. Showing details saved with this order.
                </p>
              )}

              <div className="grid gap-4 sm:grid-cols-[160px_1fr]">
                {cover && (
                  <div className="relative aspect-square overflow-hidden rounded-lg border border-border bg-secondary">
                    <Image
                      src={cover}
                      alt={title}
                      fill
                      unoptimized
                      sizes="160px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="space-y-2">
                  {product?.summary && (
                    <p className="text-sm font-medium">{product.summary}</p>
                  )}
                  {product?.description && (
                    <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                      {product.description}
                    </p>
                  )}
                  {product && (
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>Product ID: {product.id}</span>
                      {product.is_featured && <Badge variant="warning">Featured</Badge>}
                    </div>
                  )}
                  {!product && orderItem?.summary && (
                    <p className="text-sm text-muted-foreground">{orderItem.summary}</p>
                  )}
                </div>
              </div>

              {orderItem && (
                <div className="rounded-lg border border-border bg-secondary/30 p-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Purchased in this order
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="font-mono font-semibold">
                      SKU: {orderItem.sku ?? "—"}
                    </span>
                    <span className="text-muted-foreground">
                      {orderItem.quantity} × ${orderItem.unit_price.toFixed(2)}
                    </span>
                    <span className="font-semibold tabular-nums">
                      ${(orderItem.quantity * orderItem.unit_price).toFixed(2)}
                    </span>
                  </div>
                </div>
              )}

              {product ? (
                <section className="space-y-2">
                  <h3 className="text-sm font-semibold">
                    SKUs ({product.skus.length})
                  </h3>
                  {product.skus.length > 0 ? (
                    <div className="divide-y divide-border rounded-lg border border-border">
                      {product.skus.map((sku) => (
                        <div
                          key={sku.id}
                          className="flex flex-wrap items-center justify-between gap-2 p-3"
                        >
                          <div>
                            <p className="font-mono text-sm font-semibold">{sku.sku}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              ${sku.price.toFixed(2)}
                              {sku.compare_at_price !== null && (
                                <span className="ml-2 line-through">
                                  ${sku.compare_at_price.toFixed(2)}
                                </span>
                              )}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={sku.quantity === 0 ? "destructive" : "secondary"}
                            >
                              {sku.quantity} in stock
                            </Badge>
                            {orderItem?.sku === sku.sku && (
                              <Badge variant="success">Ordered</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                      No SKUs are currently available for this product.
                    </p>
                  )}
                  {orderItem?.sku && !orderedSkuExists && (
                    <p className="text-xs text-muted-foreground">
                      The SKU purchased in this order is no longer in the current catalog.
                    </p>
                  )}
                </section>
              ) : (
                !orderItem && hasError && (
                  <p className="text-sm text-destructive">
                    Could not load product details.
                  </p>
                )
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
