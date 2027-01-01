"use client"

import React, { useState } from "react"
import Image from "next/image"
import useSWR from "swr"
import { ImageIcon, Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import {
  createAdminBannerService,
  deleteAdminBannerService,
  updateAdminBannerService,
} from "@/shared/services/admin.service"
import { getBannersService } from "@/shared/services/banners.service"
import { useToast } from "@/shared/hooks/use-toast"
import { ApiError } from "@/shared/lib/errors/apiError"
import type { Banner } from "@/shared/types/api"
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
import { Skeleton } from "@/shared/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/shared/ui/table"

export default function BannersManager() {
  const toast = useToast()
  const {
    data: banners = [],
    isLoading,
    mutate,
  } = useSWR("banners", getBannersService, { revalidateOnFocus: false })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Banner | null>(null)
  const [saving, setSaving] = useState(false)

  const [displayOrder, setDisplayOrder] = useState("")
  const [imageUrl, setImageUrl] = useState("")
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [linkUrl, setLinkUrl] = useState("")

  const [deleting, setDeleting] = useState<Banner | null>(null)
  const [deletingLoading, setDeletingLoading] = useState(false)

  const openCreate = () => {
    setEditing(null)
    setDisplayOrder("")
    setImageUrl("")
    setImageFile(null)
    setLinkUrl("")
    setModalOpen(true)
  }

  const openEdit = (banner: Banner) => {
    setEditing(banner)
    setDisplayOrder(
      banner.display_order !== null && banner.display_order !== undefined
        ? String(banner.display_order)
        : ""
    )
    setImageUrl(banner.image)
    setImageFile(null)
    setLinkUrl(banner.link ?? "")
    setModalOpen(true)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()

    const trimmedUrl = imageUrl.trim()
    const trimmedLink = linkUrl.trim()
    if (!editing && !imageFile && !trimmedUrl) {
      toast.error("Please upload an image file or provide an image URL")
      return
    }

    const trimmedOrder = displayOrder.trim()
    let parsedOrder: number | null = null
    if (trimmedOrder !== "") {
      const value = Number(trimmedOrder)
      if (!Number.isInteger(value)) {
        toast.error("Display order must be a whole number")
        return
      }
      parsedOrder = value
    }

    setSaving(true)
    try {
      const payload = {
        display_order: parsedOrder,
        image: trimmedUrl || undefined,
        imageFile,
        link: trimmedLink || null,
      }
      if (editing) {
        await updateAdminBannerService(editing.id, payload)
        toast.success("Banner updated")
      } else {
        await createAdminBannerService(payload)
        toast.success("Banner created")
      }
      setModalOpen(false)
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to save banner")
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    setDeletingLoading(true)
    try {
      await deleteAdminBannerService(deleting.id)
      toast.success("Banner deleted")
      setDeleting(null)
      await mutate()
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "Failed to delete banner")
    } finally {
      setDeletingLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Banners</h1>
          <p className="text-sm text-muted-foreground">
            Manage promotional images shown in the storefront hero carousel.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="size-4" />
          Add Banner
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : banners.length === 0 ? (
            <div className="py-14 text-center">
              <ImageIcon className="mx-auto size-8 text-muted-foreground/60" />
              <p className="mt-3 text-sm font-medium">No banners yet</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Add your first banner to display it in the home carousel.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Preview</TableHead>
                  <TableHead>Display Order</TableHead>
                  <TableHead>Link</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {banners.map((banner, index) => (
                  <TableRow key={banner.id}>
                    <TableCell>
                      <div className="relative h-16 w-36 overflow-hidden rounded-lg border border-border bg-secondary">
                        <Image
                          src={banner.image}
                          alt={`Banner ${index + 1}`}
                          fill
                          unoptimized
                          sizes="144px"
                          className="object-cover"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="font-mono text-xs tabular-nums">
                        {banner.display_order ?? "—"}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-48 truncate text-sm">
                      {banner.link ? (
                        <a
                          href={banner.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary underline underline-offset-4"
                          title={banner.link}
                        >
                          {banner.link}
                        </a>
                      ) : (
                        "—"
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {banner.created_at
                        ? new Date(banner.created_at).toLocaleDateString()
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openEdit(banner)}
                          aria-label={`Edit banner ${index + 1}`}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setDeleting(banner)}
                          aria-label={`Delete banner ${index + 1}`}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent onClose={() => setModalOpen(false)}>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Banner" : "Add Banner"}</DialogTitle>
            <DialogDescription>
              Upload a banner image or provide a URL, and optionally set its carousel order and click-through link.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="banner-file">Image File</Label>
                <Input
                  id="banner-file"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="banner-url">Or Image URL</Label>
                <Input
                  id="banner-url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="banner-order">Display Order (optional)</Label>
              <Input
                id="banner-order"
                type="number"
                step="1"
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
                placeholder="1"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="banner-link">Click-through Link (optional)</Label>
              <Input
                id="banner-link"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://... or /collections/sale"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="size-4 animate-spin" />}
                {editing ? "Save Changes" : "Create Banner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent onClose={() => setDeleting(null)}>
          <DialogHeader>
            <DialogTitle>Delete Banner</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this banner? It will be removed from the storefront carousel immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={deletingLoading}
              onClick={() => void handleDelete()}
            >
              {deletingLoading && <Loader2 className="size-4 animate-spin" />}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
