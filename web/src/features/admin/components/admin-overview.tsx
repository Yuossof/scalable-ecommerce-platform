"use client"

import React from "react"
import Link from "next/link"
import useSWR from "swr"
import {
  AlertTriangle,
  ArrowUpRight,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from "lucide-react"
import { getAdminStatsService } from "@/shared/services/admin.service"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/ui/card"
import { Skeleton } from "@/shared/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table"

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value)
}

function statusVariant(status: string | null) {
  switch (status) {
    case "paid":
    case "succeeded":
    case "success":
    case "delivered":
      return "success" as const
    case "processing":
    case "shipped":
      return "info" as const
    case "cancelled":
    case "failed":
      return "destructive" as const
    default:
      return "warning" as const
  }
}

export default function AdminOverview() {
  const { data: stats, error, isLoading, mutate } = useSWR(
    "admin/stats",
    getAdminStatsService,
    { revalidateOnFocus: false }
  )

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    )
  }

  if (error || !stats) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-sm text-muted-foreground">
            Could not load dashboard metrics.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={() => void mutate()}>
            Try again
          </Button>
        </CardContent>
      </Card>
    )
  }

  const totalBreakdownOrders = stats.statusBreakdown.reduce((sum, s) => sum + s.count, 0)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Monitor store revenue, inventory health, orders, and user roles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/users">Manage Users</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href="/admin/products">Manage Products</Link>
          </Button>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-1">
            <CardDescription>Paid Revenue</CardDescription>
            <DollarSign className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {formatMoney(stats.orders.total_revenue)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Across {stats.orders.paid_orders} paid order(s)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-1">
            <CardDescription>Total Orders</CardDescription>
            <ShoppingBag className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {stats.orders.total_orders}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {stats.orders.pending_orders} awaiting fulfillment
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-1">
            <CardDescription>Products &amp; SKUs</CardDescription>
            <Package className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {stats.products.total_products}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {stats.products.total_skus} SKUs · {stats.products.featured_products} featured
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0 pb-1">
            <CardDescription>Users &amp; Admins</CardDescription>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">
              {stats.users.total_users}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {stats.users.total_customers} customers · {stats.users.total_admins} admins
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <Card className="lg:col-span-2 lg:self-start">
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Recent Orders</CardTitle>
              <CardDescription>Latest customer activity across the store</CardDescription>
            </div>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/admin/orders">
                View all
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {stats.recentOrders.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No orders placed yet.
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Payment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stats.recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs text-muted-foreground">
                        #{order.id.slice(0, 8)}
                      </TableCell>
                      <TableCell>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {order.customer_name ?? "Customer"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {order.customer_email ?? "—"}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(order.payment_status)} className="capitalize">
                          {order.payment_status ?? "pending"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant(order.status)} className="capitalize">
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatMoney(order.total)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Right Column: Order Breakdown + Low Stock */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Order Fulfillment</CardTitle>
              <CardDescription>Distribution by order status</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.statusBreakdown.length === 0 ? (
                <p className="text-sm text-muted-foreground">No order data available.</p>
              ) : (
                stats.statusBreakdown.map((item) => {
                  const pct =
                    totalBreakdownOrders > 0
                      ? Math.round((item.count / totalBreakdownOrders) * 100)
                      : 0
                  return (
                    <div key={item.status} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="capitalize font-medium text-foreground">
                          {item.status}
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full bg-foreground/80 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center gap-2">
                  <AlertTriangle className="size-4 text-amber-400" />
                  Low Stock Alerts
                </CardTitle>
                <CardDescription>
                  {stats.products.low_stock_skus} low · {stats.products.out_of_stock_skus} sold out
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" asChild>
                <Link href="/admin/products">Restock</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {stats.lowStockSkus.length === 0 ? (
                <p className="text-sm text-muted-foreground">All SKUs are well stocked.</p>
              ) : (
                <div className="space-y-2.5">
                  {stats.lowStockSkus.map((sku) => (
                    <div
                      key={sku.id}
                      className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-xs font-medium">{sku.product_name}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">{sku.sku}</p>
                      </div>
                      <Badge variant={sku.quantity === 0 ? "destructive" : "warning"}>
                        {sku.quantity === 0 ? "Out" : `${sku.quantity} left`}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
