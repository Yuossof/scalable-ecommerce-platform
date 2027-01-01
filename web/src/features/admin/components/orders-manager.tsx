"use client"

import React, { useState } from "react"
import useSWR from "swr"
import { Eye, Search, ShoppingBag } from "lucide-react"
import {
  getAdminOrdersService,
  updateAdminOrderStatusService,
} from "@/shared/services/admin.service"
import { getProductByIdService } from "@/shared/services/products.service"
import ProductDetailsDialog from "./product-details-dialog"
import { useToast } from "@/shared/hooks/use-toast"
import { ApiError } from "@/shared/lib/errors/apiError"
import type { AdminOrder, OrderItem } from "@/shared/types/api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent } from "@/shared/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"
import { Input } from "@/shared/ui/input"
import { Select } from "@/shared/ui/select"
import { Skeleton } from "@/shared/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table"

const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"] as const

function paymentVariant(status: string | null) {
  switch (status) {
    case "paid":
    case "succeeded":
    case "success":
      return "success" as const
    case "failed":
    case "canceled":
      return "destructive" as const
    default:
      return "warning" as const
  }
}

export default function OrdersManager() {
  const toast = useToast()
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [paymentFilter, setPaymentFilter] = useState("")
  const [page, setPage] = useState(1)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null)
  const [selectedProductItem, setSelectedProductItem] = useState<OrderItem | null>(null)

  const { data, isLoading, mutate } = useSWR(
    ["admin/orders", search, statusFilter, paymentFilter, page],
    () =>
      getAdminOrdersService({
        q: search.trim() || undefined,
        status: statusFilter || undefined,
        payment_status: paymentFilter || undefined,
        page,
        limit: 15,
      }),
    { revalidateOnFocus: false }
  )

  const orders = data?.orders ?? []
  const meta = data?.meta
  const selectedProductId = selectedProductItem?.product_id ?? null
  const {
    data: selectedProduct,
    isLoading: isProductLoading,
    error: productError,
  } = useSWR(
    selectedProductId
      ? (["admin/order-product", selectedProductId] as const)
      : null,
    ([, productId]) => getProductByIdService(productId),
    { revalidateOnFocus: false }
  )

  const closeOrderDetails = () => {
    setSelectedOrder(null)
    setSelectedProductItem(null)
  }

  const handleStatusChange = async (orderId: string, nextStatus: string) => {
    setUpdatingId(orderId)
    try {
      await updateAdminOrderStatusService(orderId, nextStatus)
      toast.success(`Order updated to ${nextStatus}`)
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to update order status")
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Orders</h1>
        <p className="text-sm text-muted-foreground">
          Review customer purchases, payment verification, and fulfillment status.
        </p>
      </div>

      <Card>
        <CardContent className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search by order ID, customer name, or email..."
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value)
                setPage(1)
              }}
              className="w-40"
              aria-label="Filter by fulfillment status"
            >
              <option value="">All Fulfillment</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s} className="capitalize">
                  {s}
                </option>
              ))}
            </Select>

            <Select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value)
                setPage(1)
              }}
              className="w-40"
              aria-label="Filter by payment status"
            >
              <option value="">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-3 text-sm font-medium">No orders found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Fulfillment</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const qty = order.items.reduce((sum, i) => sum + i.quantity, 0)
                  return (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div>
                          <p className="font-mono text-xs font-medium">#{order.id.slice(0, 8)}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="min-w-[160px]">
                          <p className="truncate text-sm font-medium">
                            {order.customer_name ?? "Customer"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {order.customer_email ?? "—"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground tabular-nums">
                        {qty} {qty === 1 ? "item" : "items"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={paymentVariant(order.payment_status)} className="capitalize">
                          {order.payment_status ?? "pending"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) => void handleStatusChange(order.id, e.target.value)}
                          className="h-8 w-32 text-xs capitalize"
                          aria-label={`Order ${order.id} fulfillment status`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s} value={s} className="capitalize">
                              {s}
                            </option>
                          ))}
                        </Select>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        ${order.total.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setSelectedOrder(order)}
                          aria-label={`View order ${order.id}`}
                        >
                          <Eye className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {meta && meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            Page {meta.page} of {meta.totalPages} ({meta.total} orders)
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onOpenChange={(open) => !open && closeOrderDetails()}
      >
        <DialogContent className="max-w-xl" onClose={closeOrderDetails}>
          <DialogHeader>
            <DialogTitle>Order #{selectedOrder?.id.slice(0, 8)}</DialogTitle>
            <DialogDescription>
              {selectedOrder?.customer_name ?? "Customer"} ({selectedOrder?.customer_email ?? "—"})
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="mt-4 space-y-4">
              <div className="divide-y divide-border rounded-lg border border-border">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => setSelectedProductItem(item)}
                        className="block max-w-full cursor-pointer truncate text-left text-sm font-medium hover:underline"
                        aria-label={`View product ${item.product_name ?? "details"}`}
                      >
                        {item.product_name ?? "Product"}
                      </button>
                      <p className="text-xs text-muted-foreground">
                        {item.sku ? `SKU: ${item.sku} · ` : ""}Qty {item.quantity} × $
                        {item.unit_price.toFixed(2)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold tabular-nums">
                      ${(item.quantity * item.unit_price).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5 rounded-lg border border-border bg-secondary/30 p-3 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${selectedOrder.subtotal.toFixed(2)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-success">
                    <span>
                      Discount{selectedOrder.coupon_code ? ` (${selectedOrder.coupon_code})` : ""}
                    </span>
                    <span className="tabular-nums">-${selectedOrder.discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-1.5 font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">${selectedOrder.total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <ProductDetailsDialog
        open={Boolean(selectedProductItem)}
        onOpenChange={(open) => !open && setSelectedProductItem(null)}
        product={selectedProduct ?? null}
        orderItem={selectedProductItem}
        loading={Boolean(selectedProductId && isProductLoading)}
        hasError={Boolean(productError)}
      />
    </div>
  )
}
