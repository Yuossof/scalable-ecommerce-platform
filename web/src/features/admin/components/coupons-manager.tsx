"use client"

import React, { useState } from "react"
import useSWR from "swr"
import { Loader2, Pencil, Plus, TicketPercent, Trash2 } from "lucide-react"
import {
  createAdminCouponService,
  deleteAdminCouponService,
  getAdminCouponsService,
  updateAdminCouponService,
} from "@/shared/services/admin.service"
import { useToast } from "@/shared/hooks/use-toast"
import { ApiError } from "@/shared/lib/errors/apiError"
import type { AdminCoupon } from "@/shared/types/api"
import { Badge } from "@/shared/ui/badge"
import { Button } from "@/shared/ui/button"
import { Card, CardContent } from "@/shared/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog"
import { Input } from "@/shared/ui/input"
import { Label } from "@/shared/ui/label"
import { Select } from "@/shared/ui/select"
import { Skeleton } from "@/shared/ui/skeleton"
import { Switch } from "@/shared/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table"

function toDateInputValue(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ""
  return d.toISOString().slice(0, 10)
}

export default function CouponsManager() {
  const toast = useToast()
  const { data: coupons = [], isLoading, mutate } = useSWR(
    "admin/coupons",
    getAdminCouponsService,
    { revalidateOnFocus: false }
  )

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<AdminCoupon | null>(null)
  const [saving, setSaving] = useState(false)

  const [code, setCode] = useState("")
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">("percentage")
  const [discountValue, setDiscountValue] = useState("")
  const [expiresAt, setExpiresAt] = useState("")
  const [isActive, setIsActive] = useState(true)
  const [nowMs] = useState(() => Date.now())

  const openCreate = () => {
    setEditing(null)
    setCode("")
    setDiscountType("percentage")
    setDiscountValue("15")
    const nextMonth = new Date()
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    setExpiresAt(nextMonth.toISOString().slice(0, 10))
    setIsActive(true)
    setModalOpen(true)
  }

  const openEdit = (coupon: AdminCoupon) => {
    setEditing(coupon)
    setCode(coupon.code)
    setDiscountType(coupon.discount_type)
    setDiscountValue(String(coupon.discount_value))
    setExpiresAt(toDateInputValue(coupon.expires_at))
    setIsActive(coupon.is_active)
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const val = Number(discountValue)
    if (!code.trim() || !expiresAt || !Number.isFinite(val) || val <= 0) {
      toast.error("Provide a valid coupon code, value, and expiration date")
      return
    }
    setSaving(true)
    try {
      const payload = {
        code: code.trim().toUpperCase(),
        discount_type: discountType,
        discount_value: val,
        expires_at: new Date(`${expiresAt}T23:59:59.000Z`).toISOString(),
        is_active: isActive,
      }
      if (editing) {
        await updateAdminCouponService(editing.id, payload)
        toast.success("Coupon updated")
      } else {
        await createAdminCouponService(payload)
        toast.success("Coupon created")
      }
      setModalOpen(false)
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to save coupon")
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async (coupon: AdminCoupon, nextActive: boolean) => {
    try {
      await updateAdminCouponService(coupon.id, { is_active: nextActive })
      toast.success(nextActive ? "Coupon activated" : "Coupon paused")
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to update coupon")
    }
  }

  const handleDelete = async (couponId: string) => {
    try {
      await deleteAdminCouponService(couponId)
      toast.success("Coupon deleted")
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete coupon")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Coupons</h1>
          <p className="text-sm text-muted-foreground">
            Manage promotional discount codes applied at checkout.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Create Coupon
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="py-16 text-center">
              <TicketPercent className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-3 text-sm font-medium">No coupons created yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Active</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {coupons.map((coupon) => {
                  const expired = new Date(coupon.expires_at).getTime() <= nowMs
                  return (
                    <TableRow key={coupon.id}>
                      <TableCell className="font-mono font-semibold tracking-wide">
                        {coupon.code}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {coupon.discount_type === "percentage"
                            ? `${coupon.discount_value}% OFF`
                            : `$${coupon.discount_value.toFixed(2)} OFF`}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">
                            {new Date(coupon.expires_at).toLocaleDateString()}
                          </span>
                          {expired && <Badge variant="destructive">Expired</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Switch
                          checked={coupon.is_active}
                          onCheckedChange={(val) => void handleToggleActive(coupon, val)}
                          aria-label={`Toggle coupon ${coupon.code}`}
                        />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => openEdit(coupon)}
                            aria-label={`Edit ${coupon.code}`}
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => void handleDelete(coupon.id)}
                            aria-label={`Delete ${coupon.code}`}
                            className="text-destructive hover:text-destructive/80"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent onClose={() => setModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Coupon" : "Create Coupon"}</DialogTitle>
            <DialogDescription>
              Discounts are validated server-side against the customer&apos;s cart subtotal.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="coupon-code">Promo Code</Label>
              <Input
                id="coupon-code"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="TECH20"
                className="font-mono uppercase"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="coupon-type">Discount Type</Label>
                <Select
                  id="coupon-type"
                  value={discountType}
                  onChange={(e) =>
                    setDiscountType(e.target.value as "percentage" | "fixed")
                  }
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount ($)</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="coupon-value">
                  Value ({discountType === "percentage" ? "%" : "$"})
                </Label>
                <Input
                  id="coupon-value"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={discountType === "percentage" ? 100 : undefined}
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-exp">Expiration Date</Label>
              <Input
                id="coupon-exp"
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
                required
              />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
              <span className="text-sm font-medium">Active</span>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                {editing ? "Save Changes" : "Create Coupon"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
